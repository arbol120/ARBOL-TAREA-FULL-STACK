document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    const errorMsg = document.getElementById('errorMsg');

    // Limpiamos el mensaje de error al intentar de nuevo
    errorMsg.style.display = 'none';

    try {
        const respuesta = await fetch('http://localhost:3000/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });

        // Convertimos la respuesta a JSON siempre
        const data = await respuesta.json();

        if (respuesta.ok) {
            localStorage.setItem('token', data.token);
            alert('¡Login Exitoso! Bienvenido.');
            window.location.href = 'index.html'; 
        } else {
            // SI EL SERVIDOR RESPONDE PERO CON ERROR
            // Aquí es donde mostramos "Credenciales inválidas"
            errorMsg.textContent = "❌ " + (data.message || "Credenciales inválidas");
            errorMsg.style.display = 'block';
        }

    } catch (error) {
      
        console.error('Error de red:', error);
        alert('⚠️ No se pudo establecer conexión. Asegúrate de que el servidor (Node.js) esté encendido.');
    }
});