
async function loadProfile() {

    const token = localStorage.getItem("token");

    if (!token) {
        window.location.href = "login.html";
        return;
    }

    try {
        const user = await apiRequest(
            "/users/profile",
            "GET",
            null,
            true
        );

        document.getElementById("userId").textContent = user.user_id;
        document.getElementById("username").textContent = user.username;

    } catch (error) {
        document.getElementById("homeMessage").textContent = error.message;

        localStorage.removeItem("token");
        window.location.href = "login.html";
    }
}

loadProfile();


const logoutButton = document.getElementById("logoutButton");

logoutButton.addEventListener("click", async function () {

    try {
        await apiRequest(
            "/auth/logout",
            "POST",
            null,
            true
        );

        localStorage.removeItem("token");

        window.location.href = "login.html";

    } catch (error) {
        document.getElementById("homeMessage").textContent = error.message;
    }

});

