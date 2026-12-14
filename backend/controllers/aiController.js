/**
 * 姓名：潘一天 | 学号：24001010906 |
 * 时间：2026-12-14 | 大模型：deepseek-flash
 *
 * AI 营养师控制器：代理调用大模型（密钥只存在于后端 .env），
 * 并把菜品的真实营养数据作为上下文，保证回答与门店菜单一致。
 */
const dishModel = require('../models/dishModel');
const { success } = require('../utils/response');

const SYSTEM_PROMPT = `你是轻食餐馆「轻禾」的 AI 营养师，名字叫小禾。
回答要求：
1. 只围绕轻食、营养、减脂、增肌、门店菜品展开，语气亲切、简洁，控制在 180 字以内；
2. 涉及热量与营养素时，优先引用我给你的菜单数据，不要编造不存在的菜品；
3. 不提供医疗诊断，遇到疾病相关问题建议咨询医生。`;

/** 从数据库取出推荐菜品，拼成上下文 */
async function buildDishContext() {
  const dishes = await dishModel.recommend(6);
  if (!dishes.length) return '';
  const lines = dishes.map(
    (d) => `- ${d.name}（${d.categoryName}）：${d.price} 元，${d.kcal} 千卡，蛋白质 ${d.protein}g，脂肪 ${d.fat}g，碳水 ${d.carbs}g，标签：${d.tags}`
  );
  return `门店当季推荐菜品：\n${lines.join('\n')}`;
}

/** 本地降级回答：大模型不可用时，仍能给出基于数据库的建议 */
async function localAnswer(question) {
  const dishes = await dishModel.recommend(3);
  const top = dishes[0] || { name: '牛油果鸡胸沙拉', kcal: 320, protein: 28.5 };
  const protein = dishes.reduce((s, d) => s + Number(d.protein), 0).toFixed(1);
  return `（本地营养师模式）关于「${question}」：建议优先选择高蛋白、低精制碳水的组合。`
    + `今天可以试试 ${top.name}，一份约 ${top.kcal} 千卡、蛋白质 ${top.protein} 克；`
    + `推荐菜单合计蛋白质约 ${protein} 克，搭配一份冷压果蔬汁即可补足维生素。`
    + `若有过敏或疾病史，请以医生建议为准。`;
}

/** POST /api/ai/chat  body: { question } 或 { messages: [...] } */
async function chat(req, res) {
  const question = (req.body.question || '').trim();
  const history = Array.isArray(req.body.messages) ? req.body.messages.slice(-6) : [];
  if (!question && !history.length) {
    return success(res, { answer: '你好，我是小禾，可以问我今天吃什么、某道菜的热量或减脂搭配。', mode: 'local' });
  }

  const apiKey = process.env.AI_API_KEY;
  const baseUrl = (process.env.AI_BASE_URL || '').replace(/\/$/, '');
  const model = process.env.AI_MODEL || 'deepseek-v3';

  if (!apiKey || !baseUrl) {
    const answer = await localAnswer(question || '减脂期怎么点餐');
    return success(res, { answer, mode: 'local', model: 'local-rules' });
  }

  const context = await buildDishContext();
  const messages = [
    { role: 'system', content: `${SYSTEM_PROMPT}\n\n${context}` },
    ...history.map((m) => ({ role: m.role === 'user' ? 'user' : 'assistant', content: String(m.content || '') })),
    { role: 'user', content: question }
  ];

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20000);
  try {
    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({ model, messages, temperature: 0.7, max_tokens: 500 }),
      signal: controller.signal
    });
    const payload = await response.json();
    if (!response.ok) throw new Error(payload?.error?.message || `大模型接口返回 ${response.status}`);
    const answer = payload?.choices?.[0]?.message?.content?.trim();
    if (!answer) throw new Error('大模型未返回内容');
    return success(res, { answer, mode: 'llm', model });
  } catch (err) {
    console.error('[pan__ai] 调用大模型失败：', err.message);
    const answer = await localAnswer(question || '减脂期怎么点餐');
    return success(res, { answer, mode: 'local', model: 'local-rules', error: err.message });
  } finally {
    clearTimeout(timer);
  }
}

module.exports = { chat };
