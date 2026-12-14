/**
 * 姓名：潘一天 | 学号：24001010906 |
 * 时间：2026-12-14 | 大模型：deepseek-flash
 *
 * 注册页脚本：正则校验（用户名 / 手机号 / 邮箱 / 密码一致性）与注册接口
 */
(function () {
  'use strict';
  var PAN = window.PAN;

  var RE = {
    username: /^[a-zA-Z][a-zA-Z0-9_]{3,19}$/,
    phone: /^1[3-9]\d{9}$/,
    email: /^[\w.+-]+@[\w-]+\.[\w.-]+$/
  };

  function setError(fieldId, message) {
    var field = document.getElementById(fieldId);
    if (!field) return;
    field.classList.toggle('has-error', !!message);
    field.querySelector('.pan__tip').textContent = message || '';
    return !message;
  }

  function checkUsername(value) {
    if (!value) return setError('pan-field-username', '请输入用户名');
    if (!RE.username.test(value)) return setError('pan-field-username', '字母开头，4-20 位字母数字下划线');
    return setError('pan-field-username', '');
  }

  function checkNickname(value) {
    if (!value) return setError('pan-field-nickname', '请填写昵称');
    if (value.length > 20) return setError('pan-field-nickname', '昵称不超过 20 个字');
    return setError('pan-field-nickname', '');
  }

  function checkPhone(value) {
    if (!value) return setError('pan-field-phone', '');
    if (!RE.phone.test(value)) return setError('pan-field-phone', '手机号格式不正确');
    return setError('pan-field-phone', '');
  }

  function checkEmail(value) {
    if (!value) return setError('pan-field-email', '');
    if (!RE.email.test(value)) return setError('pan-field-email', '邮箱格式不正确');
    return setError('pan-field-email', '');
  }

  function checkPassword(value) {
    if (!value) return setError('pan-field-password', '请输入密码');
    if (value.length < 6 || value.length > 20) return setError('pan-field-password', '密码长度需在 6-20 位之间');
    return setError('pan-field-password', '');
  }

  function checkConfirm(value, password) {
    if (!value) return setError('pan-field-confirm', '请再次输入密码');
    if (value !== password) return setError('pan-field-confirm', '两次输入的密码不一致');
    return setError('pan-field-confirm', '');
  }

  document.addEventListener('DOMContentLoaded', function () {
    var form = document.getElementById('pan-register-form');
    if (!form) return;

    var username = document.getElementById('pan-username');
    var nickname = document.getElementById('pan-nickname');
    var phone = document.getElementById('pan-phone');
    var email = document.getElementById('pan-email');
    var password = document.getElementById('pan-password');
    var confirm = document.getElementById('pan-confirm');

    /* 失焦即时校验，输入时清除错误 */
    username.addEventListener('blur', function () { checkUsername(this.value.trim()); });
    nickname.addEventListener('blur', function () { checkNickname(this.value.trim()); });
    phone.addEventListener('blur', function () { checkPhone(this.value.trim()); });
    email.addEventListener('blur', function () { checkEmail(this.value.trim()); });
    password.addEventListener('blur', function () { checkPassword(this.value); });
    confirm.addEventListener('blur', function () { checkConfirm(this.value, password.value); });
    form.addEventListener('input', function (event) {
      var field = event.target.closest('.pan__field');
      if (field) {
        field.classList.remove('has-error');
        field.querySelector('.pan__tip').textContent = '';
      }
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var ok = checkUsername(username.value.trim())
        && checkNickname(nickname.value.trim())
        && checkPhone(phone.value.trim())
        && checkEmail(email.value.trim())
        && checkPassword(password.value)
        && checkConfirm(confirm.value, password.value);
      if (!ok) return;

      var submit = document.getElementById('pan-register-submit');
      submit.disabled = true;
      submit.textContent = '注册中…';

      PAN.request('/user/register', {
        method: 'POST',
        body: {
          username: username.value.trim(),
          nickname: nickname.value.trim(),
          phone: phone.value.trim(),
          email: email.value.trim(),
          password: password.value
        }
      }).then(function (data) {
        PAN.auth.setToken(data.token);
        PAN.auth.setUser(data.user);
        PAN.toast('注册成功，已为你登录');
        setTimeout(function () { location.href = 'index.html'; }, 700);
      }).catch(function (err) {
        console.error('[pan__register] 注册失败', err);
        if (/用户名/.test(err.message)) setError('pan-field-username', err.message);
        submit.disabled = false;
        submit.innerHTML = '注册并登录 <svg class="pan__icon pan__icon--sm"><use href="fonts/pan-icons.svg#pan-arrow-right"></use></svg>';
      });
    });
  });
})();
