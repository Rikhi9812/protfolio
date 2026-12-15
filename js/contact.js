// お問い合わせフォーム。送信先は script.js の CONTACT で設定します。
const form = document.getElementById("mail-form");
const statusLine = document.getElementById("form-status");
const sendButton = form.querySelector(".send");

const MESSAGES = {
  sending: ["送信しています…", "Sending…"],
  sent: ["送信しました。ご連絡ありがとうございます。", "Message sent. Thank you for getting in touch."],
  failed: ["送信できませんでした。入力内容は残っています。時間をおいて、もう一度お試しください。", "The message could not be sent. Your text is still here, so please try again in a little while."],
  mailApp: ["メールアプリに内容を入力しました。アプリの送信ボタンを押すと完了です。", "Your message is ready in your mail app. Press send there to finish."],
  notReady: ["このフォームはまだ準備中のため、送信されていません。", "This form is not set up yet, so your message was not sent."],
};
function show(key) {
  statusLine.dataset.state = key;
  statusLine.textContent = MESSAGES[key][document.documentElement.lang === "en" ? 1 : 0];
}
for (const b of buttons) b.addEventListener("click", () => {
  if (statusLine.dataset.state) show(statusLine.dataset.state);
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const data = new FormData(form);
  if (data.get("_gotcha")) return; // 迷惑メール対策
  const subject = `ポートフォリオからのお問い合わせ：${data.get("name")}`;

  if (CONTACT.formEndpoint) {
    data.append("_subject", subject);
    sendButton.disabled = true;
    show("sending");
    try {
      const res = await fetch(CONTACT.formEndpoint, { method: "POST", body: data, headers: { Accept: "application/json" } });
      if (!res.ok) throw new Error(res.status);
      form.reset();
      show("sent");
    } catch {
      show("failed");
    } finally {
      sendButton.disabled = false;
    }
  } else if (CONTACT.email) {
    const body = `お名前：${data.get("name")}\r\n会社名：${data.get("company")}\r\nメール：${data.get("email")}\r\n\r\n${data.get("message")}`;
    location.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    show("mailApp");
  } else {
    show("notReady");
  }
});
