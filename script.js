// LÓGICA DEL FRONTEND - NEXAWEB SOLUTIONS//


function toggleChat() {
    const chat = document.getElementById('chat-window');
    // Si está oculto lo muestra, si está a la vista lo oculta
    if (chat.style.display === 'none' || chat.style.display === '') {
        chat.style.display = 'block';
    } else {
        chat.style.display = 'none';
    }
}

// 2. FUNCIÓN PARA CERRAR SESIÓN
function cerrarSesion() {
    // Borramos el token del almacenamiento local
    localStorage.removeItem('token');
    // Redirigimos al login inmediatamente
    window.location.href = 'login.html';
}

// 3. ENVÍO DEL PEDIDO AL SERVIDOR 
document.getElementById('formPedido').addEventListener('submit', async (e) => {
    e.preventDefault();

    // Capturamos los datos del Widget de Pedidos
    const pedido = {
        servicio: document.getElementById('servicioSelect').value,
        telefono: document.getElementById('telefonoPedido').value,
        mensaje: document.getElementById('detallesPedido').value
    };

    // Recuperamos el token que guardamos en el Login
    const token = localStorage.getItem('token');

    try {
        const respuesta = await fetch('http://localhost:3000/contacto', {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}` // Enviamos la "llave" de acceso
            },
            body: JSON.stringify(pedido)
        });

        const data = await respuesta.json();

        if (respuesta.ok) {
            alert('🚀 ¡Pedido enviado con éxito! Un asesor revisará tu solicitud.');
            e.target.reset(); // Limpia el formulario
            toggleChat();     // Cierra la ventanita
        } else {
            // Si el token falló o expiró
            alert('❌ Sesión inválida: ' + (data.message || 'Inicia sesión de nuevo.'));
            cerrarSesion();
        }
    } catch (error) {
        console.error('Error en la solicitud:', error);
        alert('❌ Error de conexión con el servidor. Verifica que Node.js esté corriendo.');
    }
});