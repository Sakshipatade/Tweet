
document.getElementById("backButton").addEventListener("click", function () {
    window.location.href = "users.html";
});

async function loadUserProfile() {
    const params = new URLSearchParams(window.location.search);
    const userId = params.get("id");

    const message = document.getElementById("profileMessage");

    if (!userId || !/^\d+$/.test(userId)) {
        message.textContent = "Invalid user ID.";
        return;
    }

    try {
        // Get currently logged-in user
        const currentUser = await apiRequest(
            "/users/profile", "GET", null, true
        );

        // Get all users and find the selected user
        const users = await apiRequest(
            "/users", "GET", null, true
        );

        const user = users.find(function (item) {
            return item.user_id === Number(userId);
        });

        if (!user) {
            message.textContent = "User not found.";
            return;
        }

        document.getElementById("userId").textContent = user.user_id;
        document.getElementById("username").textContent = user.username;

        await loadUserPosts(userId, currentUser);

    } catch (error) {
        message.textContent = error.message;

        if (error.message === "Please login first.") {
            window.location.href = "login.html";
        }
    }
}


// Load selected user's posts
async function loadUserPosts(userId, currentUser) {
    const container = document.getElementById("userPostsContainer");

    try {
        const posts = await apiRequest(
            `/users/${userId}/posts`, "GET", null, true
        );

        container.innerHTML = "";

        if (!Array.isArray(posts) || posts.length === 0) {
            container.textContent = "This user hasn't created any posts yet.";
            return;
        }

        for (const post of posts) {
            const card = document.createElement("div");
            card.className = "post-card";

            const username = document.createElement("h3");
            username.textContent = post.username;

            const content = document.createElement("p");
            content.textContent = post.content;

            const date = document.createElement("small");
            date.textContent = new Date(post.created_at).toLocaleString();

            const postFooter = document.createElement("div");
            postFooter.className = "post-footer";

            postFooter.appendChild(date);

            card.append(username, content, postFooter);

            // Comments section
            const commentsSection = document.createElement("div");
            commentsSection.className = "comments-section";

            const heading = document.createElement("h4");
            heading.textContent = "Comments";

            const commentsContainer = document.createElement("div");
            commentsContainer.className = "comments-container";

            commentsSection.append(heading, commentsContainer);

            // Add comment form
            const commentForm = document.createElement("form");
            commentForm.className = "comment-form";

            const commentInput = document.createElement("input");
            commentInput.type = "text";
            commentInput.placeholder = "Write a comment...";
            commentInput.required = true;

            const submitButton = document.createElement("button");
            submitButton.type = "submit";
            submitButton.textContent = "Comment";

            const commentMessage = document.createElement("p");

            commentForm.append(
                commentInput,
                submitButton
            );

            commentForm.addEventListener("submit", async function (event) {
                event.preventDefault();

                const commentContent = commentInput.value.trim();

                if (!commentContent) {
                    commentMessage.textContent = "Comment cannot be empty.";
                    return;
                }

                try {
                    await apiRequest(
                        "/comments",
                        "POST",
                        {
                            post_id: post.post_id,
                            comment_content: commentContent
                        },
                        true
                    );

                    commentInput.value = "";
                    commentMessage.textContent = "";

                    await loadComments(
                        post,
                        commentsContainer,
                        currentUser
                    );

                } catch (error) {
                    commentMessage.textContent = error.message;
                }
            });

            commentsSection.append(commentForm, commentMessage);

            card.appendChild(commentsSection);
            container.appendChild(card);

            await loadComments(post, commentsContainer, currentUser);
        }

    } catch (error) {
        container.textContent = error.message;
    }
}


// Load comments
async function loadComments(post, commentsContainer, currentUser) {
    commentsContainer.innerHTML = "";

    try {
        const comments = await apiRequest(
            `/posts/${post.post_id}/comments`,
            "GET",
            null,
            true
        );

        if (comments.length === 0) {
            commentsContainer.textContent = "No comments yet.";
            return;
        }

        comments.forEach(function (comment) {
            const commentCard = document.createElement("div");
            commentCard.className = "comment-card";

            const commentUsername = document.createElement("strong");
            commentUsername.textContent = comment.username;

            const commentContent = document.createElement("p");
            commentContent.textContent = comment.comment_content;

            const commentDate = document.createElement("small");
            commentDate.textContent = new Date(
                comment.created_at
            ).toLocaleString();

            const commentFooter = document.createElement("div");
            commentFooter.className = "comment-footer";

            const commentActions = document.createElement("div");
            commentActions.className = "comment-actions";

            // Only comment owner gets Edit/Delete buttons
            if (comment.user_id === currentUser.user_id) {
                const editButton = document.createElement("button");
                editButton.textContent = "Edit";
                editButton.className = "edit-button";

                editButton.addEventListener("click", function () {
                    editComment(
                        comment,
                        post,
                        commentsContainer,
                        currentUser
                    );
                });

                const deleteButton = document.createElement("button");
                deleteButton.textContent = "Delete";
                deleteButton.className = "delete-button";

                deleteButton.addEventListener("click", function () {
                    deleteComment(
                        comment.comment_id,
                        post,
                        commentsContainer,
                        currentUser
                    );
                });

                commentActions.append(editButton, deleteButton);
            }

            commentFooter.append(commentDate, commentActions);

            commentCard.append(
                commentUsername,
                commentContent,
                commentFooter
            );

            commentsContainer.appendChild(commentCard);
        });

    } catch (error) {
        commentsContainer.textContent = error.message;
    }
}


// Edit your own comment
async function editComment(comment, post, commentsContainer, currentUser) {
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

        await loadComments(post, commentsContainer, currentUser);

    } catch (error) {
        alert(error.message);
    }
}


// Delete your own comment
async function deleteComment(commentId, post, commentsContainer, currentUser) {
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

        await loadComments(post, commentsContainer, currentUser);

    } catch (error) {
        alert(error.message);
    }
}


loadUserProfile();
