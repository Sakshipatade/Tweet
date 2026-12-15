
async function loadProfile() {
    try {
        const user = await apiRequest(
            "/users/profile", "GET", null, true
        );

        document.getElementById("userId").textContent = user.user_id;
        document.getElementById("username").textContent = user.username;

        await loadMyPosts();
        await loadMyComments();

    } catch (error) {
        document.getElementById("profileMessage").textContent = error.message;
        localStorage.removeItem("token");
        window.location.href = "login.html";
    }
}


async function loadMyPosts() {
    const container = document.getElementById("myPostsContainer");

    try {
        const posts = await apiRequest(
            "/myposts", "GET", null, true
        );

        container.innerHTML = "";

        if (!Array.isArray(posts) || posts.length === 0) {
            container.textContent = "You haven't created any posts yet.";
            return;
        }

        posts.forEach(function (post) {
            const card = document.createElement("div");
            card.className = "post-card";

            const content = document.createElement("p");
            content.textContent = post.content;

            const date = document.createElement("small");
            date.textContent = new Date(post.created_at).toLocaleString();

            card.append(content, date);
            container.appendChild(card);
        });

    } catch (error) {
        container.textContent = error.message;
    }
}


async function loadMyComments() {
    const container = document.getElementById("myCommentsContainer");

    try {
        const comments = await apiRequest(
            "/comments/me", "GET", null, true
        );

        container.innerHTML = "";

        if (!Array.isArray(comments) || comments.length === 0) {
            container.textContent = "You haven't written any comments yet.";
            return;
        }

        comments.forEach(function (comment) {
            const card = document.createElement("div");
            card.className = "comment-card";

            const content = document.createElement("p");
            content.textContent = comment.comment_content;

            card.appendChild(content);
            container.appendChild(card);
        });

    } catch (error) {
        container.textContent = error.message;
    }
}


const logoutButton = document.getElementById("logoutButton");

logoutButton.addEventListener("click", async function () {
    try {
        await apiRequest("/auth/logout", "POST", null, true);
        localStorage.removeItem("token");
        window.location.href = "login.html";

    } catch (error) {
        document.getElementById("profileMessage").textContent = error.message;
    }
});


loadProfile();
