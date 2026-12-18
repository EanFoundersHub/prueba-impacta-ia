const c = await (await fetch("./contenido.json?rev=11",{cache:"no-store"})).json();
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
const saludo=add(main,"p","Hola","saludo");
add(main, "p", c.intro, "intro");
if(api&&codigo){
  fetch(api+"/api/invitacion",{method:"POST",headers,body:"{}"})
    .then(r=>r.ok?r.json():{}).then(info=>{
      if(!info.saludo)return;
      saludo.textContent=info.saludo;
      const aviso=add(document.querySelector("header"),"div",null,"aviso");
      add(aviso,"span",null,"reloj").setAttribute("aria-hidden","true");
      add(aviso,"span",info.recordatorio);
    }).catch(()=>{});
}
const chips = add(main, "div", null, "chips");
for (const chip of c.chips) add(chips, "span", chip);
for (const [i, r] of c.retos.entries()) {
  const section = add(main, "section");
  const head = add(section, "div", null, "meta");
  add(head, "span", "Reto "+(i+1));
  if (r.etiqueta_caso) add(head, "small", r.etiqueta_caso);
  add(section, "h2", r.titulo);
  for (const p of r.problema) add(section, "p", p);
  const tarea = add(section, "div", null, "tarea");
  for (const p of r.tarea) add(tarea, "p", p);
  if (!r.productos_caso) continue;
  const datos=add(section,"details"); add(datos,"summary",r.titulo_datos);
  add(datos, "p", r.nota_datos);
  const table = add(datos, "table");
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
  const lista = add(datos, "ul");
  for (const p of r.pedidos_caso) add(lista, "li", p);
}
const criterios = add(main, "section");
add(criterios, "h2", "Qué vamos a mirar");
const lista = add(criterios, "ul");
for (const item of c.que_vamos_a_mirar) add(lista, "li", item);
const form = add(main, "form");
form.method = "post";
const a=c.archivos,subidas=[];
const contacto=add(form,"div",null,"contacto");
// Los dos paneles permanecen en el formulario para conservar respuestas y archivos.
const caja=add(form,"div",null,"respuestas");
const barra=add(caja,"div",null,"pestanas");
barra.setAttribute("role","tablist");
barra.setAttribute("aria-label","Respuestas");
const paneles=new Map();
function abrir(id){
  for(const [clave,{tab,panel}] of paneles){
    const activo=clave===id;
    tab.setAttribute("aria-selected",String(activo));
    tab.tabIndex=activo?0:-1;
    panel.hidden=!activo;
  }
}
for(const [i,r] of c.retos.entries()){
  const tab=add(barra,"button","Reto "+(i+1),"secondary");
  tab.type="button";
  tab.id="tab-"+r.id;
  tab.setAttribute("role","tab");
  const panel=add(caja,"div",null,"panel");
  panel.id="panel-"+r.id;
  panel.setAttribute("role","tabpanel");
  panel.setAttribute("aria-labelledby",tab.id);
  tab.setAttribute("aria-controls",panel.id);
  paneles.set(r.id,{tab,panel});
  tab.onclick=()=>abrir(r.id);
  tab.onkeydown=e=>{
    const n=c.retos.length;
    const indice={ArrowRight:(i+1)%n,ArrowLeft:(i+n-1)%n,Home:0,End:n-1}[e.key];
    if(indice===undefined)return;
    e.preventDefault();
    const destino=c.retos[indice].id;
    abrir(destino);
    paneles.get(destino).tab.focus();
  };
}
abrir(c.retos[0].id);
for (const f of c.formulario) {
  const zona=paneles.get(f.grupo)?.panel||contacto;
  const label = add(zona, "label", f.etiqueta);
  if (f.ayuda) add(label, "small", f.ayuda);
  const field = add(label, f.tipo === "parrafo" ? "textarea" : "input");
  if (field.tagName === "INPUT")
    field.type = { correo: "email", url: "url" }[f.tipo] || "text";
  if (f.obligatorio) field.setAttribute("aria-required", "true");
  field.name = f.id;
  if(f.grupo)field.addEventListener("invalid",()=>abrir(f.grupo));
  field.maxLength = { nombre: 200, correo: 254 }[f.id] || 16000;
  if(f.id==="a1_enlace"||f.id==="a2_repo"){
    const label=add(zona,'label',f.grupo==='reto1'?'O carga los archivos del reto 1':'O carga los archivos del reto 2')
    const upload=add(label,'input')
    Object.assign(upload,{type:'file',multiple:true,accept:'image/*,video/*,.pdf,.zip'})
    subidas.push({upload,reto:f.grupo})
  }
}
add(caja,'p','Hasta '+a.maximo+' archivos en total · '+a.mb_por_archivo+' MB por archivo · '+a.tipos.join(', '))
for(const [i,r] of c.retos.entries()){
 const section=main.querySelectorAll("section")[i]
 const button=add(section,"button","Responder Reto "+(i+1),"responder")
 button.type="button"
 const field=form.elements[c.formulario.find(f=>f.grupo===r.id).id]
 field.id=field.name
 button.setAttribute("aria-controls",paneles.get(r.id).panel.id)
 button.onclick=()=>{
   abrir(r.id)
   field.focus({preventScroll:true})
   caja.scrollIntoView({block:"start"})
 }
}
const actions = add(form, "div", null, "actions");
const guardar = add(actions, "button", "Guardar respuestas", "secondary");
guardar.type = "button";
const send = add(actions, "button", "Enviar");
send.type = "submit";
const status = add(form, "p");
status.setAttribute("role", "status");
const respaldo=add(form,"details");
add(respaldo,"summary","Copiar mis respuestas");
const copia=add(respaldo,"textarea");
copia.readOnly=true;
copia.setAttribute("aria-label","Copia de mis respuestas");
const aviso=add(document.body,"dialog");
aviso.setAttribute("aria-labelledby","titulo-aviso");
add(aviso,"h2","Entrega incompleta").id="titulo-aviso";
const textoAviso=add(aviso,"p");
const opciones=add(aviso,"div",null,"actions");
const volver=add(opciones,"button","Volver y completar","secondary");
const continuar=add(opciones,"button","Enviar de todos modos");
volver.onclick=()=>aviso.close("volver");
continuar.onclick=()=>aviso.close("enviar");
function faltaReto(){
  return c.retos.find(r=>
    !c.formulario.some(f=>f.grupo===r.id&&form.elements[f.id].value.trim()) &&
    !subidas.some(s=>s.reto===r.id&&s.upload.files.length)
  );
}
function actualizarEnvio(){
  send.textContent=faltaReto()?"Enviar":"Enviar entrega";
}
const values = () =>
  Object.fromEntries(
    c.formulario.map((f) => [f.id, form.elements[f.id].value]),
  );

// Borrador adaptado del formulario de participación de Swisscontact.
const key = "impacta-prueba-v1"+(codigo||"");
let timer = { inicio: null };
function saveDraft() {
  try {
    localStorage.setItem(key, JSON.stringify({ timer, fields: values() }));
    return true;
  } catch {return false;}
}
try {
  const draft = JSON.parse(localStorage.getItem(key));
  if (draft) {
    for (const f of c.formulario)
      form.elements[f.id].value = draft.fields[f.id] || "";
    timer = draft.timer;
  }
} catch {}
actualizarEnvio();
let pendiente,cola=Promise.resolve(),revision=0;
function respaldar(){
  clearTimeout(pendiente);
  pendiente=null;
  if(!codigo||!timer.inicio||send.disabled)return false;
  const body=JSON.stringify(values());
  cola=cola.then(async()=>{
    const r=await fetch(api+"/api/borrador",{method:"POST",headers:{...headers,"Content-Type":"application/json"},body,keepalive:new Blob([body]).size<60000,signal:AbortSignal.timeout(12000)});
    return r.status===204;
  }).catch(()=>false);
  return cola;
}
guardar.onclick=async()=>{
  const actual=revision;
  guardar.disabled=true;
  status.textContent="Guardando…";
  const local=saveDraft();
  const remoto=await respaldar();
  guardar.disabled=false;
  if(actual!==revision||send.disabled)return;
  status.textContent=remoto?"Respuestas guardadas como borrador. La entrega aún no se ha enviado.":
    local?"Borrador guardado solo en este navegador. La entrega aún no se ha enviado.":"No se pudieron guardar las respuestas.";
  if(subidas.some(s=>s.upload.files.length))status.textContent+=" Los archivos se cargan al enviar. Si recargas la página, tendrás que seleccionarlos de nuevo.";
};
form.oninput = () => {
  revision++;
  actualizarEnvio();
  if(respaldo.open)actualizarCopia();
  status.textContent = "";
  saveDraft();
  clearTimeout(pendiente);
  pendiente=setTimeout(respaldar,1400);
};
document.addEventListener("visibilitychange",()=>{if(document.hidden&&pendiente)respaldar()});
const toggle = document.querySelector("#toggle");
const contenido=[...main.querySelectorAll("section,form")];
let ocupado=false;
contenido.forEach(el=>el.hidden=true);
async function empezar(){
  if(ocupado)return;
  ocupado=true;toggle.disabled=true;
  try{
    if(codigo){
    const r=await fetch(api+"/api/inicio",{method:"POST",headers,body:"{}"});
    if(!r.ok)throw Error();
    const data=await r.json();
    timer={inicio:data.inicio};
    }else timer.inicio??=new Date().toISOString();
    contenido.forEach(el=>el.hidden=false);
    toggle.hidden=true;
    saveDraft();
  }catch{timer.inicio=null;toggle.textContent="Reintentar"}
  finally{ocupado=false;toggle.disabled=false}
}
toggle.onclick=empezar;
if(timer.inicio)void empezar();

function actualizarCopia(){
  const data = values();
  copia.value = c.formulario
    .map((f) => f.etiqueta + "\n" + data[f.id])
    .join("\n\n");
}
respaldo.ontoggle=async()=>{
  if(!respaldo.open)return;
  actualizarCopia();
  try{await navigator.clipboard.writeText(copia.value);status.textContent="Respuestas copiadas."}
  catch{copia.select()}
};
form.onsubmit = async (event) => {
  event.preventDefault();
  if(send.disabled||aviso.open)return;
  const v = values();
  const adjuntos=subidas.flatMap(({upload,reto})=>Array.from(upload.files,file=>({file,reto})));
  if (!v.nombre.trim()) {
    status.textContent = c.mensajes.falta_nombre;
    form.elements.nombre.focus();
    return;
  }
  if (
    !adjuntos.length &&
    !c.formulario.some((f) => f.grupo && v[f.id].trim())
  ) {
    status.textContent = c.mensajes.falta_algo;
    return;
  }
  if (
    adjuntos.length > a.maximo ||
    adjuntos.some(({file:f}) => f.size > a.mb_por_archivo * 1024 ** 2)
  ) {
    status.textContent = "Se excedió el límite permitido.";
    return;
  }
  const falta=faltaReto();
  if(falta){
    const numero=c.retos.indexOf(falta)+1;
    textoAviso.textContent="El reto "+numero+" no tiene respuesta, enlace ni archivo. Si continúas, tu entrega se enviará incompleta.";
    aviso.returnValue="";
    const decision=new Promise(resolve=>aviso.addEventListener("close",()=>resolve(aviso.returnValue),{once:true}));
    aviso.showModal();
    if(await decision!=="enviar"){
      abrir(falta.id);
      paneles.get(falta.id).panel.querySelector("input").focus();
      return;
    }
  }
  const body = new FormData(form);
  
  if (timer.inicio) body.set("iniciado_en", timer.inicio);
  clearTimeout(pendiente);pendiente=null;
  send.disabled = true;
  guardar.disabled=true;
  status.textContent = "…";
  try {
    await cola;
    const lote=crypto.randomUUID();
    if(api&&adjuntos.length)body.set('lote',lote)
    for(const [i,{file,reto}] of adjuntos.entries()){
      status.textContent='Cargando archivo '+(i+1)+' de '+adjuntos.length+'…'
      if(!api){body.append('archivos',file);continue}
      const digest=await crypto.subtle.digest('SHA-256',await file.arrayBuffer())
      const sha256=Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('')
      const part=new FormData()
      part.set('lote',lote);part.set('reto',reto);part.set('sha256',sha256);part.set('archivo',file)
      const r=await fetch(api+'/api/archivo',{method:'POST',headers,body:part})
      if(!r.ok){status.textContent=await r.text();return}
      const result=await r.json()
      if(result.sha256!==sha256||!result.ref)throw Error()
      body.append('refs',result.ref)
    }
    const res = await fetch(api+"/api/submissions", { method: "POST", headers, body });
    const message = await res.text();
    status.textContent = res.status === 201 ? c.mensajes.exito : message;
    if (res.status === 201) {

      try {
        localStorage.removeItem(key);
      } catch {}
    }
  } catch {
    status.textContent = "No se pudo enviar la entrega.";
  } finally {
    send.disabled = false;
    guardar.disabled=false;
  }
};



