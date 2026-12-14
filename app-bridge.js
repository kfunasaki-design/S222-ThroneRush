
/* ========================================
   App Bridge
   Main JavaScript
======================================== */

document.addEventListener("DOMContentLoaded", () => {

  /* ======================================
     Elements
  ====================================== */

  const messageList = document.getElementById("messageList");
  const messageCount = document.getElementById("messageCount");
  const clearMessages = document.getElementById("clearMessages");

  const replyText = document.getElementById("replyText");
  const clearReply = document.getElementById("clearReply");
  const copyReply = document.getElementById("copyReply");

  const translationSite = document.getElementById("translationSite");
  const openTranslation = document.getElementById("openTranslation");

  const receiveStatus = document.getElementById("receiveStatus");
  const replyStatus = document.getElementById("replyStatus");


  /* ======================================
     State
  ====================================== */

  let messages = [];

  let translationWindow = null;

  const MAX_MESSAGES = 100;


  /* ======================================
     Status
  ====================================== */

  function setReceiveStatus(text) {
    if (receiveStatus) {
      receiveStatus.textContent = text;
    }
  }

  function setReplyStatus(text) {
    if (replyStatus) {
      replyStatus.textContent = text;
    }
  }


  /* ======================================
     Clipboard
  ====================================== */

  async function copyToClipboard(text) {

    try {

      await navigator.clipboard.writeText(text);

      return true;

    } catch (error) {

      console.error("Clipboard error:", error);

      return false;

    }

  }


  /* ======================================
     Message Count
  ====================================== */

  function updateMessageCount() {

    if (messageCount) {
      messageCount.textContent = `${messages.length} messages`;
    }

  }


  /* ======================================
     Render Messages
  ====================================== */

  function renderMessages() {

    if (!messageList) return;

    messageList.innerHTML = "";

    messages.forEach((message) => {

      const item = document.createElement("article");
      item.className = "message-item";

      const info = document.createElement("div");
      info.className = "message-info";

      const author = document.createElement("span");
      author.className = "message-author";
      author.textContent = message.author;

      const time = document.createElement("span");
      time.className = "message-time";
      time.textContent = message.time;

      const content = document.createElement("div");
      content.className = "message-content";
      content.textContent = message.content;

      const actions = document.createElement("div");
      actions.className = "message-actions";

      const copyButton = document.createElement("button");
      copyButton.className = "copy-message";
      copyButton.type = "button";
      copyButton.textContent = "Copy";

      copyButton.addEventListener("click", async () => {

        const success = await copyToClipboard(message.content);

        if (success) {
          setReceiveStatus("Message copied.");
        } else {
          setReceiveStatus("Copy failed.");
        }

      });

      info.append(author, time);
      actions.appendChild(copyButton);

      item.append(info, content, actions);

      messageList.appendChild(item);

    });

    updateMessageCount();

    // 常に最新メッセージを表示
    messageList.scrollTop = messageList.scrollHeight;

  }


  /* ======================================
     Add Message
  ====================================== */

  function addMessage(author, content, time = null) {

    const message = {

      author: String(author || "Unknown"),

      content: String(content || ""),

      time: time || new Date().toLocaleTimeString(
        "ja-JP",
        {
          hour: "2-digit",
          minute: "2-digit"
        }
      )

    };

    messages.push(message);

    // 保存件数を制限
    if (messages.length > MAX_MESSAGES) {
      messages.shift();
    }

    renderMessages();

    setReceiveStatus("Message received.");

  }


  /* ======================================
     Clear Messages
  ====================================== */

  if (clearMessages) {

    clearMessages.addEventListener("click", () => {

      messages = [];

      renderMessages();

      setReceiveStatus("Messages cleared.");

    });

  }


  /* ======================================
     Reply Clear
  ====================================== */

  if (clearReply) {

    clearReply.addEventListener("click", () => {

      replyText.value = "";

      setReplyStatus("Reply cleared.");

      replyText.focus();

    });

  }


  /* ======================================
     Reply Copy
  ====================================== */

  if (copyReply) {

    copyReply.addEventListener("click", async () => {

      const text = replyText.value;

      if (!text.trim()) {

        setReplyStatus("Nothing to copy.");

        return;

      }

      const success = await copyToClipboard(text);

      if (success) {

        setReplyStatus("Reply copied.");

      } else {

        setReplyStatus("Copy failed.");

      }

    });

  }


  /* ======================================
     Translation Window
  ====================================== */

  if (openTranslation && translationSite) {

    openTranslation.addEventListener("click", () => {

      const url = translationSite.value;

      if (!url) return;

      // 既存ウィンドウを再利用
      if (translationWindow && !translationWindow.closed) {

        translationWindow.location.href = url;

        translationWindow.focus();

        return;

      }

      // 新しい翻訳ウィンドウを開く
      translationWindow = window.open(
        url,
        "AppBridgeTranslation",
        "width=900,height=750,resizable=yes,scrollbars=yes"
      );

      if (!translationWindow) {

        setReplyStatus(
          "Popup blocked. Please allow popups for this site."
        );

      }

    });

  }


  /* ======================================
     Initial Setup
  ====================================== */

  renderMessages();

  setReceiveStatus("Waiting for Discord connection...");

  setReplyStatus("Ready");


  /* ======================================
     External Access
     Future Discord Bot Integration
  ====================================== */

  window.AppBridge = {

    addMessage,

    clearMessages: () => {

      messages = [];

      renderMessages();

      setReceiveStatus("Messages cleared.");

    },

    getMessages: () => [...messages]

  };

});
