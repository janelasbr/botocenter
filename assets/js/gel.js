/* Gel da Botocenter: sérum em movimento nos verdes da marca, com gotas que reagem ao mouse. WebGL puro, sem biblioteca.
   Sem WebGL ou com movimento reduzido, fica o degradê do CSS. Para fora da tela, para de desenhar. */
(function () {
  "use strict";
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var VS = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";
  var FS = [
    "precision highp float;uniform vec2 R;uniform float T;uniform vec2 M;uniform float F;uniform float Q;",
    "float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}",
    "float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}",
    "float fb(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*n(p);p=p*2.02+7.3;a*=.5;}return v;}",
    "vec3 fundo(vec2 p){vec2 q=vec2(fb(p*1.1+T*.05),fb(p*1.1+4.-T*.04));float f=fb(p*1.2+q*1.9+T*.03);",
    " vec3 c=mix(vec3(.082,.29,.27),vec3(.13,.47,.43),smoothstep(.25,.62,f));c=mix(c,vec3(.05,.58,.58),smoothstep(.5,.85,q.x*.7+f*.45));c=mix(c,vec3(.36,.72,.66),smoothstep(.62,.95,f+q.y*.22)*.7);return c;}",
    "float sm(float a,float b,float k){float x=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,x)-k*x*(1.-x);}",
    "float gotas(vec2 p){float w=R.x/R.y;float d=length(p-M)-.085*F;",
    " d=sm(d,length(p-vec2(w*.10-Q+.05*sin(T*.31),.26+.07*cos(T*.27)))-.13,.13);",
    " d=sm(d,length(p-vec2(w*.20-Q+.06*cos(T*.22),.12+.05*sin(T*.36)))-.07,.13);",
    " d=sm(d,length(p-vec2(w*.87+.04*sin(T*.25+2.),.68+.07*sin(T*.21)))-.16,.13);",
    " d=sm(d,length(p-vec2(w*.78+.07*cos(T*.29),.86+.04*cos(T*.33)))-.06,.13);",
    " d=sm(d,length(p-vec2(w*.93+.03*cos(T*.4),.34+.06*sin(T*.3+1.)))-.05,.13);return d;}",
    "void main(){vec2 p=gl_FragCoord.xy/R.y;float d=gotas(p);vec3 c=fundo(p);",
    " if(d<.012){vec2 e=vec2(.004,0.);vec2 g=vec2(gotas(p+e)-gotas(p-e),gotas(p+e.yx)-gotas(p-e.yx))/.008;",
    "  float b=clamp(1.+d/.11,0.,1.);float z=sqrt(max(0.,1.-b*b));vec3 N=normalize(vec3(g*b,z+.12));",
    "  vec3 r=fundo(p-N.xy*.16)*1.16+vec3(.02,.05,.05);float s=pow(max(dot(N,normalize(vec3(-.5,.75,.62))),0.),38.);",
    "  float s2=pow(max(dot(N,normalize(vec3(.6,-.7,.4))),0.),10.);r+=s*.85+s2*vec3(.18,.42,.40)*.55+pow(b,5.)*.10;",
    "  c=mix(c,r,smoothstep(.006,-.004,d));}",
    " c+=(h(gl_FragCoord.xy+T)-.5)*.018;gl_FragColor=vec4(c,1.);}"
  ].join("\n");

  function ligar(tela) {
    var gl = tela.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
    if (!gl) return;
    function sh(t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return gl.getShaderParameter(o, gl.COMPILE_STATUS) ? o : (console.warn(gl.getShaderInfoLog(o)), null); }
    var v = sh(gl.VERTEX_SHADER, VS), f = sh(gl.FRAGMENT_SHADER, FS); if (!v || !f) return;
    var p = gl.createProgram(); gl.attachShader(p, v); gl.attachShader(p, f); gl.linkProgram(p); gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.bindAttribLocation(p, 0, "a"); gl.vertexAttribPointer(gl.getAttribLocation(p, "a"), 2, gl.FLOAT, false, 0, 0);
    var U = { R: gl.getUniformLocation(p, "R"), T: gl.getUniformLocation(p, "T"), M: gl.getUniformLocation(p, "M"), F: gl.getUniformLocation(p, "F") }; gl.uniform1f(gl.getUniformLocation(p, "Q"), "quieto" in tela.dataset ? .9 : 0);
    var alvo = [.5, .5], m = [.5, .5], forca = 0, quer = 0, vivo = false, pedido = 0, ini = performance.now() - 9000, nivel = 1, antes = 0, soma = 0, conta = 0;
    function medir() { var r = tela.getBoundingClientRect(), k = Math.min(devicePixelRatio || 1, 1.5) * (innerWidth < 700 ? .6 : .55) * nivel; tela.width = Math.max(2, r.width * k); tela.height = Math.max(2, r.height * k); gl.viewport(0, 0, tela.width, tela.height); }
    function quadro(t) {
      pedido = 0; if (!vivo) return;
      // aparelho lento: a cada 40 quadros, se a média passar de 22 ms, desenha com menos pontos
      if (antes && t - antes < 200) { soma += t - antes; if (++conta === 40) { if (soma / 40 > 22 && nivel > .4) { nivel *= .72; medir(); } soma = conta = 0; } } antes = t;
      m[0] += (alvo[0] - m[0]) * .07; m[1] += (alvo[1] - m[1]) * .07; forca += (quer - forca) * .06;
      gl.uniform2f(U.R, tela.width, tela.height); gl.uniform1f(U.T, (t - ini) / 1000); gl.uniform2f(U.M, m[0], m[1]); gl.uniform1f(U.F, forca);
      gl.drawArrays(gl.TRIANGLES, 0, 3); tela.classList.add("pronta");
      pedido = requestAnimationFrame(quadro);
    }
    tela.parentNode.addEventListener("pointermove", function (e) { if (e.pointerType === "touch") return; var r = tela.getBoundingClientRect(); alvo = [(e.clientX - r.left) / r.height, 1 - (e.clientY - r.top) / r.height]; quer = 1; }, { passive: true });
    tela.parentNode.addEventListener("pointerleave", function () { quer = 0; });
    new ResizeObserver(medir).observe(tela); medir();
    function acordar(sim) { vivo = sim && !document.hidden; if (vivo && !pedido) pedido = requestAnimationFrame(quadro); }
    var visto = false; new IntersectionObserver(function (es) { visto = es[0].isIntersecting; acordar(visto); }).observe(tela);
    document.addEventListener("visibilitychange", function () { acordar(visto); });
  }
  document.querySelectorAll("canvas.gel").forEach(ligar);
})();
