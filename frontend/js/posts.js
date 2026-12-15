
async function loadPosts() {

    const postsContainer = document.getElementById("postsContainer");
    const postsMessage = document.getElementById("postsMessage");

    try {

        // Get the currently logged-in user
        const currentUser = await apiRequest(
            "/users/profile",
            "GET",
            null,
            true
        );

        // Get all posts
        const posts = await apiRequest(
            "/posts",
            "GET",
            null,
            true
        );

        postsContainer.innerHTML = "";

        if (posts.length === 0) {
            postsMessage.textContent = "No posts available.";
            return;
        }

        postsMessage.textContent = "";

        posts.forEach(function (post) {

            const postCard = document.createElement("div");
            postCard.className = "post-card";

            const username = document.createElement("h3");
            username.textContent = post.username;

            const content = document.createElement("p");
            content.textContent = post.content;

            const date = document.createElement("small");
            date.textContent = new Date(post.created_at).toLocaleString();

            postCard.appendChild(username);
            postCard.appendChild(content);
            postCard.appendChild(date);

            // Show Edit and Delete buttons only for own posts
            if (post.user_id === currentUser.user_id) {

                const editButton = document.createElement("button");
                editButton.textContent = "Edit";
                editButton.className = "edit-button";

                editButton.addEventListener("click", function () {
                    editPost(post);
                });

                const deleteButton = document.createElement("button");
                deleteButton.textContent = "Delete";
                deleteButton.className = "delete-button";

                deleteButton.addEventListener("click", function () {
                    deletePost(post.post_id);
                });

                postCard.appendChild(editButton);
                postCard.appendChild(deleteButton);
            }

            postsContainer.appendChild(postCard);

        });

    } catch (error) {

        postsMessage.textContent = error.message;

    }
}


// Edit Post
async function editPost(post) {

    const updatedContent = prompt("Edit your post:", post.content);

    if (updatedContent === null) {
        return;
    }

    const content = updatedContent.trim();

    if (!content) {
        alert("Post cannot be empty.");
        return;
    }

    try {

        await apiRequest(
            `/posts/${post.post_id}`,
            "PUT",
            { content: content },
            true
        );

        alert("Post updated successfully!");

        await loadPosts();

    } catch (error) {

        alert(error.message);

    }
}


// Delete Post
async function deletePost(postId) {

    const confirmDelete = confirm("Are you sure you want to delete this post?");

    if (!confirmDelete) {
        return;
    }

    try {

        await apiRequest(
            `/posts/${postId}`,
            "DELETE",
            null,
            true
        );

        alert("Post deleted successfully!");

        await loadPosts();

    } catch (error) {

        alert(error.message);

    }
}


loadPosts();


// Create Post
const createPostForm = document.getElementById("createPostForm");

createPostForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const content = document.getElementById("postContent").value.trim();
    const message = document.getElementById("createPostMessage");

    if (!content) {
        message.textContent = "Post cannot be empty.";
        return;
    }

    try {

        const result = await apiRequest(
            "/posts",
            "POST",
            { content: content },
            true
        );

        message.textContent = result;
        message.style.color = "green";

        createPostForm.reset();

        await loadPosts();

    } catch (error) {

        message.textContent = error.message;
        message.style.color = "red";

    }

});
