const c = await (await fetch("./contenido.json?rev=2",{cache:"no-store"})).json();
const main = document.querySelector("main");
function add(parent, tag, text, cls) {
  const el = document.createElement(tag);
  if (text) el.textContent = text;
  if (cls) el.className = cls;
  parent.append(el);
  return el;
}
const [marca, ...resto] = c.etiqueta.split(" · ");
const api=location.hostname==="eanfoundershub.github.io"?"https://impacta-prueba-ia.afcaballero.workers.dev":""; const codigo=location.hash.slice(1)||location.pathname.match(/^\/p\/([a-f0-9-]+)$/)?.[1];
const headers=codigo?{"X-Invitacion":codigo}:{};
document.querySelector(".logo").alt="Universidad Ean · "+marca;
add(main, "div", resto.join(" · "), "kicker");
document.title = c.titulo;
add(main, "h1", c.titulo);
add(main, "p", c.intro, "intro");
const chips = add(main, "div", null, "chips");
for (const chip of c.chips) add(chips, "span", chip);
for (const [i, r] of c.retos.entries()) {
  const section = add(main, "section");
  const head = add(section, "div", null, "meta");
  add(head, "span", c.chips[i + 1]);
  if (r.etiqueta_caso) add(head, "small", r.etiqueta_caso);
  add(section, "h2", r.titulo);
  for (const p of r.problema) add(section, "p", p);
  const tarea = add(section, "div", null, "tarea");
  for (const p of r.tarea) add(tarea, "p", p);
  if (!r.productos_caso) continue;
  add(section, "h3", r.titulo_datos);
  add(section, "p", r.nota_datos);
  const table = add(section, "table");
  const tr = add(table, "tr");
  for (const k of Object.keys(r.productos_caso[0]))
    add(
      tr,
      "th",
      k === "presentacion" ? "Presentación" : k[0].toUpperCase() + k.slice(1),
    );
  for (const producto of r.productos_caso) {
    const row = add(table, "tr");
    for (const v of Object.values(producto)) add(row, "td", v);
  }
  const lista = add(section, "ul");
  for (const p of r.pedidos_caso) add(lista, "li", p);
}
const criterios = add(main, "section");
add(criterios, "h2", "Qué vamos a mirar");
const lista = add(criterios, "ul");
for (const item of c.que_vamos_a_mirar) add(lista, "li", item);
const form = add(main, "form");
form.method = "post";
for (const f of c.formulario) {
  const label = add(form, "label", f.etiqueta);
  if (f.ayuda) add(label, "small", f.ayuda);
  const field = add(label, f.tipo === "parrafo" ? "textarea" : "input");
  if (field.tagName === "INPUT")
    field.type = { correo: "email", url: "url" }[f.tipo] || "text";
  if (f.obligatorio) field.setAttribute("aria-required", "true");
  field.name = f.id;
  field.maxLength = { nombre: 200, correo: 254 }[f.id] || 16000;
}
const a = c.archivos;
const files = add(
  add(
    form,
    "label",
    "Archivos · " +
      a.maximo +
      " × " +
      a.mb_por_archivo +
      " MB · " +
      a.tipos.join(", "),
  ),
  "input",
);
Object.assign(files, {
  type: "file",
  multiple: true,
  name: "archivos",
  accept: "image/*,video/*,.pdf,.zip",
});
const actions = add(form, "div", null, "actions");
const send = add(actions, "button", "Enviar mi entrega");
const copy = add(actions, "button", "Copiar mis respuestas", "secondary");
copy.type = "button";
const status = add(form, "p");
status.setAttribute("role", "status");
const values = () =>
  Object.fromEntries(
    c.formulario.map((f) => [f.id, form.elements[f.id].value]),
  );

// Borrador adaptado del formulario de participación de Swisscontact.
const key = "impacta-prueba-v1"+(codigo||"");
let timer = { inicio: null, desde: null, usado: 0 };
function saveDraft() {
  try {
    localStorage.setItem(key, JSON.stringify({ timer, fields: values() }));
  } catch {}
}
try {
  const draft = JSON.parse(localStorage.getItem(key));
  if (draft) {
    for (const f of c.formulario)
      form.elements[f.id].value = draft.fields[f.id] || "";
    timer = draft.timer;
  }
} catch {}
let pendiente;
function respaldar(){
  clearTimeout(pendiente);
  if(!codigo||!timer.inicio||send.disabled)return;
  fetch(api+"/api/borrador",{method:"POST",headers:{...headers,"Content-Type":"application/json"},body:JSON.stringify(values()),keepalive:true}).catch(()=>{});
}
form.oninput = () => {
  status.textContent = "";
  saveDraft();
  clearTimeout(pendiente);
  pendiente=setTimeout(respaldar,1400);
};
document.addEventListener("visibilitychange",()=>{if(document.hidden&&pendiente)respaldar()});
const toggle = document.querySelector("#toggle");
const display = document.querySelector("[role=timer]");
const elapsed = () =>
  timer.usado + (timer.desde ? Date.now() - timer.desde : 0);
function tick() {
  const s = Math.max(
    0,
    Math.ceil(c.cronometro_minutos * 60 - elapsed() / 1000),
  );
  display.textContent = [Math.floor(s / 60), s % 60]
    .map((x) => String(x).padStart(2, "0"))
    .join(":");
  toggle.disabled = !s;
  toggle.textContent = timer.desde
    ? "Pausar"
    : timer.inicio
      ? "Reanudar"
      : "Iniciar";
}
const contenido=[...main.querySelectorAll("section,form")];
let ocupado=false;
if(codigo)contenido.forEach(el=>el.hidden=true);
async function empezar(){
  if(ocupado)return;
  ocupado=true;
  try{
    const r=await fetch(api+"/api/inicio",{method:"POST",headers,body:"{}"});
    if(!r.ok)throw Error();
    const data=await r.json();
    if(timer.inicio!==data.inicio)timer={inicio:data.inicio,desde:Date.now(),usado:Math.max(0,data.ahora-Date.parse(data.inicio))};
    contenido.forEach(el=>el.hidden=false);
    saveDraft();tick();
  }catch{timer.inicio=null;toggle.textContent="Reintentar"}
  finally{ocupado=false}
}
if(codigo&&timer.inicio)void empezar();
toggle.onclick = () => {
  if(codigo&&!timer.inicio)return empezar();
  timer.inicio ??= new Date().toISOString();
  if (timer.desde) {
    timer.usado = elapsed();
    timer.desde = null;
  } else timer.desde = Date.now();
  saveDraft();
  tick();
};
tick();
setInterval(tick, 500);

copy.onclick = async () => {
  const data = values();
  const text = c.formulario
    .map((f) => f.etiqueta + "\n" + data[f.id])
    .join("\n\n");
  try {
    await navigator.clipboard.writeText(text);
    status.textContent = "Respuestas copiadas.";
  } catch {
    const area = add(form, "textarea", text);
    area.readOnly = true;
    area.select();
  }
};
form.onsubmit = async (event) => {
  event.preventDefault();
  const v = values();
  if (!v.nombre.trim()) {
    status.textContent = c.mensajes.falta_nombre;
    form.elements.nombre.focus();
    return;
  }
  if (
    !files.files.length &&
    !c.formulario.some((f) => f.grupo && v[f.id].trim())
  ) {
    status.textContent = c.mensajes.falta_algo;
    return;
  }
  if (
    files.files.length > a.maximo ||
    [...files.files].some((f) => f.size > a.mb_por_archivo * 1024 ** 2)
  ) {
    status.textContent = "Se excedió el límite permitido.";
    return;
  }
  const body = new FormData(form);
  if (!files.files.length) body.delete("archivos");
  if (timer.inicio) body.set("iniciado_en", timer.inicio);
  clearTimeout(pendiente);pendiente=null;
  send.disabled = true;
  status.textContent = "…";
  try {
    const res = await fetch(api+"/api/submissions", { method: "POST", headers, body });
    const message = await res.text();
    status.textContent = res.status === 201 ? c.mensajes.exito : message;
    if (res.status === 201) {
      if (timer.desde) toggle.click();
      try {
        localStorage.removeItem(key);
      } catch {}
    }
  } catch {
    status.textContent = "No se pudo enviar la entrega.";
  } finally {
    send.disabled = false;
  }
};


