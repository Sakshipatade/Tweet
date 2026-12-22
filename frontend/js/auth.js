
// Registration
const registerForm = document.getElementById("registerForm");

if (registerForm) {
    registerForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const username = document.getElementById("username").value.trim();
        const password = document.getElementById("password").value;
        const confirmPassword = document.getElementById("confirmPassword").value;

        const message = document.getElementById("registerMessage");

        if (password !== confirmPassword) {
            message.textContent = "Passwords do not match!";
            return;
        }

        try {
            const result = await apiRequest(
                "/users",
                "POST",
                {
                    username: username,
                    password: password
                }
            );

            message.textContent = result || "Registration successful!";
            message.style.color = "green";

        } catch (error) {
            message.textContent = error.message;
            message.style.color = "red";
        }
    });
}


// Login
const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const username = document.getElementById("username").value.trim();
        const password = document.getElementById("password").value;

        const message = document.getElementById("loginMessage");

        try {
            const result = await apiRequest(
                "/auth/login",
                "POST",
                {
                    username: username,
                    password: password
                }
            );

            // Store the complete Bearer token
            localStorage.setItem("token", result.token);

            message.textContent = "Login successful!";
            message.style.color = "green";

            window.location.href = "index.html";


        } catch (error) {
            message.textContent = error.message;
            message.style.color = "red";
        }
    });
}
