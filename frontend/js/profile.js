
// Load Profile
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


// Load My Posts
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
            date.textContent = new Date(
                post.created_at
            ).toLocaleString();

            // Post footer
            const postFooter = document.createElement("div");
            postFooter.className = "post-footer";

            postFooter.appendChild(date);

            // Edit button
            const editButton = document.createElement("button");
            editButton.textContent = "Edit";
            editButton.className = "edit-button";

            editButton.addEventListener("click", function () {
                editMyPost(post);
            });

            // Delete button
            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Delete";
            deleteButton.className = "delete-button";

            deleteButton.addEventListener("click", function () {
                deleteMyPost(post.post_id);
            });

            const postActions = document.createElement("div");
            postActions.className = "post-actions";

            postActions.append(editButton, deleteButton);
            postFooter.appendChild(postActions);

            card.append(content, postFooter);
            container.appendChild(card);
        });

    } catch (error) {
        container.textContent = error.message;
    }
}


// Edit My Post
async function editMyPost(post) {
    const updatedContent = prompt(
        "Edit your post:",
        post.content
    );

    if (updatedContent === null) return;

    const content = updatedContent.trim();

    if (!content) {
        alert("Post cannot be empty.");
        return;
    }

    try {
        await apiRequest(
            `/posts/${post.post_id}`,
            "PUT",
            { content },
            true
        );

        alert("Post updated successfully!");

        await loadMyPosts();

    } catch (error) {
        alert(error.message);
    }
}


// Delete My Post
async function deleteMyPost(postId) {
    if (!confirm("Are you sure you want to delete this post?")) {
        return;
    }

    try {
        await apiRequest(
            `/posts/${postId}`,
            "DELETE",
            null,
            true
        );

        await loadMyPosts();
        await loadMyComments();

    } catch (error) {
        alert(error.message);
    }
}


// Load My Comments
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

            // Original post
            const originalPost = document.createElement("div");
            originalPost.className = "commented-post";

            const postAuthor = document.createElement("small");
            postAuthor.textContent = `Post by @${comment.post_username}`;

            const postContent = document.createElement("p");
            postContent.textContent = comment.post_content;

            originalPost.append(postAuthor, postContent);

            // Your comment
            const commentLabel = document.createElement("div");
            commentLabel.className = "my-comment-label";
            commentLabel.textContent = "Your comment";

            const commentContent = document.createElement("p");
            commentContent.textContent = comment.comment_content;

            const commentDate = document.createElement("small");
            commentDate.textContent = new Date(
                comment.created_at
            ).toLocaleString();

            // Comment footer
            const commentFooter = document.createElement("div");
            commentFooter.className = "comment-footer";

            commentFooter.appendChild(commentDate);

            // Edit button
            const editButton = document.createElement("button");
            editButton.textContent = "Edit";
            editButton.className = "edit-button";

            editButton.addEventListener("click", function () {
                editMyComment(comment);
            });

            // Delete button
            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Delete";
            deleteButton.className = "delete-button";

            deleteButton.addEventListener("click", function () {
                deleteMyComment(comment.comment_id);
            });

            const commentActions = document.createElement("div");
            commentActions.className = "comment-actions";

            commentActions.append(editButton, deleteButton);
            commentFooter.appendChild(commentActions);

            card.append(
                originalPost,
                commentLabel,
                commentContent,
                commentFooter
            );

            container.appendChild(card);
        });

    } catch (error) {
        container.textContent = error.message;
    }
}


// Edit My Comment
async function editMyComment(comment) {
    const updatedContent = prompt(
        "Edit your comment:",
        comment.comment_content
    );

    if (updatedContent === null) return;

    const commentContent = updatedContent.trim();

    if (!commentContent) {
        alert("Comment cannot be empty.");
        return;
    }

    try {
        await apiRequest(
            `/comments/${comment.comment_id}`,
            "PUT",
            { comment_content: commentContent },
            true
        );

        await loadMyComments();

    } catch (error) {
        alert(error.message);
    }
}


// Delete My Comment
async function deleteMyComment(commentId) {
    if (!confirm("Are you sure you want to delete this comment?")) {
        return;
    }

    try {
        await apiRequest(
            `/comments/${commentId}`,
            "DELETE",
            null,
            true
        );

        await loadMyComments();

    } catch (error) {
        alert(error.message);
    }
}


// Logout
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


// Load Profile
loadProfile();
