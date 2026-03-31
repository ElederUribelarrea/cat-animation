const btn = document.getElementById('btn-trigger');
const container = document.getElementById('main-container');
const textContainer = document.getElementById('text-container');
const catBody = document.getElementById('cat-body-motive'); // Contenedor de movimiento lateral y profundidad

// --- CAMBIA TU FRASE INICIAL AQUÍ ---
const FRASE_INICIAL = "Miau... Bobolon!";
const VELOCIDAD = 75; // ms por letra

// 1. EJECUCIÓN AUTOMÁTICA AL CARGAR
window.onload = async () => {
    // Preparar posición de escritura (cerca, delante)
    catBody.classList.add('writing-pos');
    await wait(500); 

    // Aparece el gato y el cartel
    container.classList.add('active');
    await wait(800); // Esperar a que suba

    // Escribe y se mueve de lado a lado (pegado a la pizarra)
    await typeWriterWithMovement(FRASE_INICIAL, textContainer, VELOCIDAD);
    
    // Apartarse y ALEJARSE (se hace pequeño y va a la derecha detras)
    await moveCatAway();

    // Mostrar botón
    btn.style.display = "block";
};

// 2. LOGICA DEL BOTÓN
btn.addEventListener('click', async () => {
    const userText = prompt("¿Qué quieres que escriba ahora?", "¡Miau, miau!");
    
    if (userText) {
        btn.disabled = true;
        
        // Vuelve a posición de escritura (cerca, delante)
        await moveCatToWrite();
        
        // Borrar texto actual (con leve movimiento aleatorio)
        await deleteWriter(textContainer, 30);
        
        // Escribir nuevo texto con movimiento lateral (cerca)
        await typeWriterWithMovement(userText, textContainer, VELOCIDAD);
        
        // Volver a apartarse (lejos, detrás)
        await moveCatAway();
        
        btn.disabled = false;
    }
});

// --- FUNCIONES MOTOR DE MOVIMIENTO Y PROFUNDIDAD ---

// Escribe texto y mueve al gato lateralmente mientras está ACERCADO
function typeWriterWithMovement(text, element, speed) {
    return new Promise((resolve) => {
        let i = 0;
        element.innerHTML = "";
        
        // Rango lateral sobre el cartel (35% a 65% del contenedor)
        const startLeft = 35; 
        const endLeft = 65;   
        const totalRange = endLeft - startLeft;

        function type() {
            if (i < text.length) {
                element.innerHTML += text.charAt(i);
                i++;

                // Movimiento lateral proporcional al progreso
                const progress = i / text.length;
                const currentLeft = startLeft + (totalRange * progress);
                
                // Aplicar movimiento lateral (la escala la da la clase writing-pos)
                catBody.style.left = `${currentLeft}%`;

                setTimeout(type, speed);
            } else {
                resolve();
            }
        }
        type();
    });
}

// Función para apartar al gato (se mueve lejos y detrás)
async function moveCatAway() {
    // Ocultar la tiza
    const chalk = document.querySelector('.chalk');
    if(chalk) chalk.style.opacity = '0';
    
    // Cambiar clases CSS para alejar (scale(0.85) y mover a la derecha detras)
    catBody.classList.remove('writing-pos');
    catBody.classList.add('away-pos');
    
    await wait(500); // Esperar a que termine la animación de CSS
}

// Función para volver a posición de escritura (se acerca y pone delante)
async function moveCatToWrite() {
    // Mostrar la tiza
    const chalk = document.querySelector('.chalk');
    if(chalk) chalk.style.opacity = '1';
    
    // Volver a las clases CSS que lo acercan (scale(1.1) y centro delante)
    catBody.classList.remove('away-pos');
    catBody.classList.add('writing-pos');
    
    await wait(500); // Esperar movimiento
}


// --- FUNCIONES AUXILIARES BÁSICAS (Promesas) ---

function wait(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

function deleteWriter(element, speed) {
    return new Promise((resolve) => {
        function del() {
            let text = element.innerHTML;
            if (text.length > 0) {
                element.innerHTML = text.substring(0, text.length - 1);
                setTimeout(del, speed);
            } else { resolve(); }
        }
        del();
    });
}