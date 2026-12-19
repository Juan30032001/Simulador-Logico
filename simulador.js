
// Creación de compuertas lógicas
function g(id, type, ...inps) {
    return { id, type, inps };
}

// Semana 2: Compuertas básicas y circuito de ventilación
const basic = [
    g("P", "AND", "A", "B"),
    g("Q", "OR", "A", "B"),
    g("R", "XOR", "A", "B"),
    g("N", "NOT", "A")
];

const lab2 = [
    g("P", "AND", "A", "B"),
    g("F", "OR", "P", "C")
];

// Semana 3: Álgebra de Boole
const f3 = [
    g("nA", "NOT", "A"),
    g("nB", "NOT", "B"),
    g("P", "AND", "A", "B"),
    g("Q", "AND", "A", "nB"),
    g("R", "AND", "nA", "C"),
    g("F", "OR", "P", "Q", "R")
];

const s3 = [
    g("F", "OR", "A", "C")
];

// Semana 4: Mapas de Karnaugh
const f4 = [
    g("nA", "NOT", "A"),
    g("nB", "NOT", "B"),
    g("nC", "NOT", "C"),
    g("m0", "AND", "nA", "nB", "nC"),
    g("m2", "AND", "nA", "B", "nC"),
    g("m4", "AND", "A", "nB", "nC"),
    g("m6", "AND", "A", "B", "nC"),
    g("m7", "AND", "A", "B", "C"),
    g("F", "OR", "m0", "m2", "m4", "m6", "m7")
];

const s4 = [
    g("nC", "NOT", "C"),
    g("P", "AND", "A", "B"),
    g("F", "OR", "nC", "P")
];

// Evaluación de las compuertas
function evaluate(net, bits) {
    let v = {
        A: bits[0],
        B: bits[1],
        C: bits[2]
    };

    let levels = { A: 0, B: 0, C: 0 };

    for (const { id, type, inps } of net) {
        let a = inps.map(x => v[x]);

        switch (type) {
            case "AND":
                v[id] = Number(a.every(Boolean));
                break;

            case "OR":
                v[id] = Number(a.some(Boolean));
                break;

            case "XOR":
                v[id] = a[0] ^ a[1];
                break;

            case "NOT":
                v[id] = 1 - a[0];
                break;
        }

        levels[id] = 1 + Math.max(
            ...inps.map(x => levels[x])
        );
    }

    return { v, levels };
}

// Configuración de las cuatro semanas
const configurations = [
    {
        name: "Semana 1 - Códigos",
        title: "Conversión de sistemas numéricos"
    },
    {
        name: "Semana 2 - Compuertas",
        title: "Ventilación: F = AB + C",
        desc: "A: temperatura alta; B: modo automático; C: activación manual.",
        nets: [lab2, basic],
        labels: ["Circuito de ventilación", "Compuertas básicas"],
        theory: ([a, b, c]) => Number((a && b) || c)
    },
    {
        name: "Semana 3 - Boole",
        title: "Aviso de incidencias: F = AB + AB′ + A′C",
        desc: "A: fallo principal; B: turno nocturno; C: fallo auxiliar.",
        nets: [f3, s3],
        labels: ["Función original", "Función simplificada"],
        theory: ([a, b, c]) => Number(a || c)
    },
    {
        name: "Semana 4 - Karnaugh",
        title: "Indicador de revisión: F = Σm(0, 2, 4, 6, 7)",
        desc: "A: temperatura alta; B: carga elevada; C: comunicación normal.",
        nets: [f4, s4],
        labels: ["Suma de minterms", "Circuito minimizado"],
        theory: ([a, b, c]) => Number(c === 0 || (a && b))
    }
];

let week = 0;
let variant = 0;
let bits = [1, 1, 0];
let num = 173;

const el = id => document.getElementById(id);

const col = x => x ? "#13814a" : "#76848d";

// Generación de todas las combinaciones binarias
function allBits(n) {
    return Array.from(
        { length: 2 ** n },
        (_, i) => Array.from(
            { length: n },
            (_, j) => (i >> (n - 1 - j)) & 1
        )
    );
}

// Selección de semana
function selectWeek(i) {
    week = i;
    variant = 0;
    bits = i === 3 ? [1, 0, 1] : [1, 1, 0];

    render();
}

// Creación gráfica de las compuertas
function gateSvg(gt, values) {
    const n = gt.inps.length;
    const H = Math.max(68, n * 16 + 18);
    const cy = H / 2;

    let ins = gt.inps.map((k, i) => {
        let yy = cy + (i - (n - 1) / 2) * 15;

        return `
            <text x="4" y="${yy + 4}"
                  class="net" fill="${col(values[k])}">
                ${k}=${values[k]}
            </text>
            <path d="M52 ${yy} H81"
                  stroke="${col(values[k])}"
                  stroke-width="2.6" fill="none"/>
        `;
    }).join("");

    let sy = cy - Math.max(20, (n - 1) * 7.5 + 6);
    let ey = H - sy;
    let path;

    if (gt.type === "AND") {
        path = `M81 ${sy} H111 Q151 ${sy} 151 ${cy}
                Q151 ${ey} 111 ${ey} H81 Z`;
    } else if (gt.type === "NOT") {
        path = `M81 ${cy - 21} L143 ${cy}
                L81 ${cy + 21} Z`;
    } else {
        path = `M81 ${sy} Q119 ${sy} 151 ${cy}
                Q119 ${ey} 81 ${ey}
                Q97 ${cy} 81 ${sy} Z`;
    }

    let extra = "";

    if (gt.type === "NOT") {
        extra = `
            <circle cx="147" cy="${cy}" r="4"
                    fill="white" stroke="#25343d"
                    stroke-width="2"/>
        `;
    }

    if (gt.type === "XOR") {
        extra = `
            <path d="M75 ${sy} Q91 ${cy} 75 ${ey}"
                  fill="none" stroke="#25343d"
                  stroke-width="1.8"/>
        `;
    }

    return `
        <svg class="gate" viewBox="0 0 210 ${H}">
            ${ins}

            <path d="${path}" fill="white"
                  stroke="#25343d" stroke-width="1.8"/>

            ${extra}

            <text x="113" y="${cy + 4}"
                  text-anchor="middle" font-size="11">
                ${gt.type}
            </text>

            <path d="M151 ${cy} H173"
                  stroke="${col(values[gt.id])}"
                  stroke-width="3"/>

            <text x="176" y="${cy + 4}"
                  class="net" fill="${col(values[gt.id])}">
                ${gt.id}=${values[gt.id]}
            </text>
        </svg>
    `;
}

// Semana 1: Conversiones numéricas
function renderNumbers() {
    let binario = num.toString(2).padStart(8, "0");
    let octal = num.toString(8);
    let hexadecimal = num.toString(16).toUpperCase();
    let gray = (num ^ (num >> 1))
        .toString(2).padStart(8, "0");

    el("diagram").innerHTML = `
        <h2>Conversión de sistemas y códigos numéricos</h2>

        <p>Introduce un número entre 0 y 255.</p>

        <label>
            Decimal:
            <input type="number" class="number"
                   min="0" max="255" value="${num}"
                   onchange="changeNumber(this.value)">
        </label>

        <div class="bases">
            <div>Decimal<strong>${num}</strong></div>
            <div>Binario<strong>${binario}</strong></div>
            <div>Octal<strong>${octal}</strong></div>
            <div>Hexadecimal<strong>${hexadecimal}</strong></div>
        </div>

        <h3>Código Gray</h3>
        <p>Binario: ${binario} → Gray: ${gray}</p>

        <h3>Código ASCII</h3>
        <p>01001111 (79) = O</p>
        <p>01001011 (75) = K</p>
        <p>Mensaje obtenido: OK</p>
    `;

    let checks = [
        parseInt(binario, 2),
        parseInt(octal, 8),
        parseInt(hexadecimal, 16)
    ];

    let correctas = checks.filter(x => x === num).length;

    el("table").innerHTML = `
        <h2>Verificación inversa</h2>

        <table>
            <tr><th>Base</th><th>Decimal</th></tr>
            <tr><td>2</td><td>${checks[0]}</td></tr>
            <tr><td>8</td><td>${checks[1]}</td></tr>
            <tr><td>16</td><td>${checks[2]}</td></tr>
        </table>

        <div class="summary">
            ${correctas}/3 conversiones correctas
        </div>
    `;
}

function changeNumber(value) {
    num = Math.max(
        0, Math.min(255, Math.trunc(Number(value) || 0))
    );

    render();
}

// Generación del mapa de Karnaugh
function renderKarnaugh() {
    let html = `
        <h3>Mapa de Karnaugh</h3>

        <table class="map">
            <tr>
                <th>A / BC</th>
                <th>00</th>
                <th>01</th>
                <th>11</th>
                <th>10</th>
            </tr>
    `;

    for (let a of [0, 1]) {
        html += `<tr><th>${a}</th>`;

        for (let [b, c] of [
            [0, 0], [0, 1], [1, 1], [1, 0]
        ]) {
            let val = configurations[3].theory([a, b, c]);

            let classes = "";
            if (val) classes += "one ";
            if (c === 0) classes += "edge ";
            if (a === 1 && b === 1) classes += "pair";

            html += `<td class="${classes}">${val}</td>`;
        }

        html += "</tr>";
    }

    html += `
        </table>

        <p class="legend">
            Grupo verde: C′. Grupo naranja: AB.
        </p>

        <p><strong>Función mínima: F = C′ + AB</strong></p>
    `;

    el("table").innerHTML += html;
}

// Generación de tablas de verdad
function renderTable(cfg, isBasic) {
    let n = isBasic ? 2 : 3;
    let rows = allBits(n);
    let pass = 0;

    let headers = isBasic
        ? ["A", "B", "AND", "OR", "XOR", "NOT A"]
        : week === 1
            ? ["A", "B", "C", "Teoría", "Sim."]
            : ["A", "B", "C", "Original", "Reducida"];

    let html = "<table><thead><tr>";

    html += headers.map(x => `<th>${x}</th>`).join("");
    html += "</tr></thead><tbody>";

    for (let r of rows) {
        let vals;
        let ok;

        if (isBasic) {
            let z = evaluate(basic, r).v;

            vals = [...r, z.P, z.Q, z.R, z.N];

            ok = z.P === (r[0] & r[1]) &&
                 z.Q === (r[0] | r[1]) &&
                 z.R === (r[0] ^ r[1]) &&
                 z.N === 1 - r[0];

        } else if (week === 1) {
            let original = evaluate(cfg.nets[0], r).v.F;
            let teoria = cfg.theory(r);

            vals = [...r, teoria, original];
            ok = teoria === original;

        } else {
            let original = evaluate(cfg.nets[0], r).v.F;
            let reducida = evaluate(cfg.nets[1], r).v.F;

            vals = [...r, original, reducida];

            ok = original === reducida &&
                 reducida === cfg.theory(r);
        }

        if (ok) pass++;

        let selected = r.every((x, i) => x === bits[i]);

        html += `<tr class="${selected ? "selected" : ""}">`;
        html += vals.map(x => `<td>${x}</td>`).join("");
        html += "</tr>";
    }

    html += "</tbody></table>";

    el("table").innerHTML = `
        <h2>Tabla de verdad</h2>
        <p>Verificación de todas las combinaciones.</p>

        ${html}

        <div class="summary">
            ${pass}/${rows.length} combinaciones correctas
        </div>
    `;

    if (week === 3) {
        renderKarnaugh();
    }
}

// Renderizado de los circuitos
function renderCircuit() {
    let cfg = configurations[week];
    let net = cfg.nets[variant];
    let { v, levels } = evaluate(net, bits);

    let isBasic = week === 1 && variant === 1;
    let n = isBasic ? 2 : 3;

    let max = Math.max(
        ...net.map(t => levels[t.id])
    );

    let stages = "";

    for (let i = 1; i <= max; i++) {
        stages += `<div class="stage"><h4>Etapa ${i}</h4>`;

        stages += net
            .filter(t => levels[t.id] === i)
            .map(t => gateSvg(t, v))
            .join("");

        stages += "</div>";
    }

    let inputs = bits.slice(0, n).map((x, i) => `
        <button class="input ${x ? "on" : ""}"
                onclick="toggleInput(${i})">
            ${["A", "B", "C"][i]} = ${x}
        </button>
    `).join("");

    let switches = cfg.labels.map((label, i) => `
        <button class="${variant === i ? "active" : ""}"
                onclick="selectVariant(${i})">
            ${label}
        </button>
    `).join("");

    let result = isBasic
        ? `AND=${v.P} | OR=${v.Q} | XOR=${v.R} | NOT=${v.N}`
        : `F = ${v.F}`;

    el("diagram").innerHTML = `
        <h2>${cfg.title}</h2>
        <p class="desc">${cfg.desc}</p>

        <div class="switch">${switches}</div>

        <h3>Entradas interactivas</h3>

        <div class="inputs">
            ${inputs}

            <div class="result ${v.F ? "on" : ""}">
                ${result}
            </div>
        </div>

        <h3>Diagrama de conexiones (${net.length} compuertas)</h3>

        <div class="stages">${stages}</div>

        <p class="legend">
            Verde = 1; gris = 0.
            Las etiquetas iguales representan la misma señal.
        </p>
    `;

    renderTable(cfg, isBasic);
}

function toggleInput(i) {
    bits[i] ^= 1;
    render();
}

function selectVariant(i) {
    variant = i;
    render();
}

// Función principal
function render() {
    el("nav").innerHTML = configurations.map((cfg, i) => `
        <button class="${week === i ? "active" : ""}"
                onclick="selectWeek(${i})">
            ${cfg.name}
        </button>
    `).join("");

    if (week === 0) {
        renderNumbers();
    } else {
        renderCircuit();
    }
}

// Inicio del simulador
render();
