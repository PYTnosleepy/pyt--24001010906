/**
 * 姓名：潘一天 | 学号：24001010906 |
 * 时间：2026-12-14 | 大模型：deepseek-flash
 *
 * 登录页脚本：表单校验、登录接口、登录态保存与跳转
 */
(function () {
  'use strict';
  var PAN = window.PAN;

  function setError(fieldId, message) {
    var field = document.getElementById(fieldId);
    if (!field) return;
    field.classList.toggle('has-error', !!message);
    field.querySelector('.pan__tip').textContent = message || '';
  }

  function validate(username, password) {
    var ok = true;
    if (!username) {
      setError('pan-field-username', '请输入用户名');
      ok = false;
    } else {
      setError('pan-field-username', '');
    }
    if (!password) {
      setError('pan-field-password', '请输入密码');
      ok = false;
    } else if (password.length < 6) {
      setError('pan-field-password', '密码至少 6 位');
      ok = false;
    } else {
      setError('pan-field-password', '');
    }
    return ok;
  }

  document.addEventListener('DOMContentLoaded', function () {
    var form = document.getElementById('pan-login-form');
    if (!form) return;

    var remembered = localStorage.getItem('pan__remember_username');
    if (remembered) {
      document.getElementById('pan-username').value = remembered;
      document.getElementById('pan-remember').checked = true;
    }

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var username = document.getElementById('pan-username').value.trim();
      var password = document.getElementById('pan-password').value;
      if (!validate(username, password)) return;

      var submit = document.getElementById('pan-login-submit');
      submit.disabled = true;
      submit.textContent = '登录中…';

      PAN.request('/user/login', { method: 'POST', body: { username: username, password: password } })
        .then(function (data) {
          PAN.auth.setToken(data.token);
          PAN.auth.setUser(data.user);
          if (document.getElementById('pan-remember').checked) {
            localStorage.setItem('pan__remember_username', username);
          } else {
            localStorage.removeItem('pan__remember_username');
          }
          PAN.toast('登录成功，欢迎回来');
          console.log('[pan__login] 登录成功', data.user);

          var redirect = PAN.util.query('redirect');
          var target = redirect ? decodeURIComponent(redirect) : (data.user.role === 'admin' ? 'admin/index.html' : 'index.html');
          setTimeout(function () { location.href = target; }, 600);
        })
        .catch(function (err) {
          console.error('[pan__login] 登录失败', err);
          setError('pan-field-password', err.message || '用户名或密码错误');
          submit.disabled = false;
          submit.innerHTML = '登录 <svg class="pan__icon pan__icon--sm"><use href="fonts/pan-icons.svg#pan-arrow-right"></use></svg>';
        });
    });
  });
})();
