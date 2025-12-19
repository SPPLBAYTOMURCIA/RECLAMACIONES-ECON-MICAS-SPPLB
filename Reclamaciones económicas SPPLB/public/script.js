(function(){
  const statusEl = document.getElementById("status");
  const emailEl = document.getElementById("email");
  const form = document.getElementById("accessForm");

  // Restore saved email (local only)
  const saved = localStorage.getItem("spplb_email") || "";
  if (saved) emailEl.value = saved;

  function setStatus(msg, kind){
    statusEl.textContent = msg || "";
    statusEl.style.color = kind === "error" ? "#ffb4b4" : (kind === "ok" ? "#b9ffcf" : "");
  }

  function getEmail(){
    return (emailEl.value || "").trim();
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const email = getEmail();
    if(!email){
      setStatus("Introduce tu correo.", "error");
      return;
    }
    localStorage.setItem("spplb_email", email);
    setStatus("Correo guardado en este dispositivo. La autorización se comprobará al descargar.", "ok");
  });

  async function downloadDoc(docKey){
    const email = getEmail() || (localStorage.getItem("spplb_email") || "");
    if(!email){
      setStatus("Introduce tu correo para descargar.", "error");
      return;
    }
    setStatus("Comprobando autorización y preparando descarga…");

    let res;
    try{
      res = await fetch("/api/download", {
        method: "POST",
        headers: {"Content-Type":"application/json"},
        body: JSON.stringify({ email, doc: docKey })
      });
    }catch(err){
      setStatus("No se pudo conectar. Revisa tu conexión.", "error");
      return;
    }

    if(!res.ok){
      let msg = "No se pudo descargar.";
      try{
        const j = await res.json();
        if(j && j.error) msg = j.error;
      }catch(_){}
      setStatus(msg, "error");
      return;
    }

    const blob = await res.blob();
    const cd = res.headers.get("content-disposition") || "";
    const match = /filename="([^"]+)"/i.exec(cd);
    const filename = match ? match[1] : "solicitud.docx";

    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);

    setStatus("Descarga iniciada.", "ok");
  }

  document.querySelectorAll(".download").forEach(btn => {
    btn.addEventListener("click", () => downloadDoc(btn.dataset.doc));
  });
})();
