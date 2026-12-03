// About-me chat: when the chat window scrolls into view, messages arrive one
// at a time like a real conversation. Before each of Hasini's replies a
// "typing…" bubble shows, and the window keeps scrolling to the newest message.
(function () {
  const chat = document.getElementById("aboutChat");
  if (!chat) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return; // everything just shows

  const body = chat.querySelector(".chat-body");
  const top = chat.querySelector(".chat-top");
  const msgs = [...chat.querySelectorAll(".msg")];
  chat.classList.add("play");
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const toBottom = () => { body.scrollTop = body.scrollHeight; };

  async function play() {
    for (const m of msgs) {
      if (m.classList.contains("me")) {
        // typing bubble, a little longer for longer replies
        const dots = document.createElement("div");
        dots.className = "msg me dots shown";
        dots.innerHTML = "<p><i></i><i></i><i></i></p>";
        m.before(dots);
        top.classList.add("typing");
        toBottom();
        await wait(Math.min(450 + m.textContent.length * 6, 1300));
        dots.remove();
        top.classList.remove("typing");
      } else {
        await wait(500);
      }
      m.classList.add("shown");
      toBottom();
    }
  }

  const io = new IntersectionObserver(([e]) => {
    if (e.isIntersecting) { io.disconnect(); play(); }
  }, { threshold: 0.4 });
  io.observe(chat);
})();
