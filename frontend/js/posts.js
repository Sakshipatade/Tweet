
let currentPage = 1;
const pageSize = 5;
let totalPages = 0;


// Display pagination controls
function displayPagination() {
    const controls = document.getElementById("paginationControls");

    controls.innerHTML = "";

    if (totalPages === 0) return;

    const previousButton = document.createElement("button");
    previousButton.textContent = "Previous";
    previousButton.disabled = currentPage === 1;

    previousButton.addEventListener("click", function () {
        if (currentPage > 1) {
            currentPage--;
            loadPosts();
        }
    });

    const pageInfo = document.createElement("span");
    pageInfo.textContent = ` Page ${currentPage} of ${totalPages} `;

    const nextButton = document.createElement("button");
    nextButton.textContent = "Next";
    nextButton.disabled = currentPage === totalPages;

    nextButton.addEventListener("click", function () {
        if (currentPage < totalPages) {
            currentPage++;
            loadPosts();
        }
    });

    controls.append(previousButton, pageInfo, nextButton);
}


// Load posts
async function loadPosts() {
    const postsContainer = document.getElementById("postsContainer");
    const postsMessage = document.getElementById("postsMessage");

    try {
        const currentUser = await apiRequest(
            "/users/profile", "GET", null, true
        );

        const result = await apiRequest(
            `/posts?page=${currentPage}&page_size=${pageSize}`,
            "GET",
            null,
            true
        );

        const posts = result.posts;
        totalPages = result.total_pages;

        postsContainer.innerHTML = "";

        if (posts.length === 0) {
            postsMessage.textContent = "No posts available.";
            document.getElementById("paginationControls").innerHTML = "";
            return;
        }

        postsMessage.textContent = "";

        for (const post of posts) {
            const postCard = document.createElement("div");
            postCard.className = "post-card";

            const username = document.createElement("h3");
            username.textContent = post.username;

            const content = document.createElement("p");
            content.textContent = post.content;

            const date = document.createElement("small");
            date.textContent = new Date(
                post.created_at
            ).toLocaleString();

            postCard.append(username, content);

            // Post footer: date and action buttons
            const postFooter = document.createElement("div");
            postFooter.className = "post-footer";

            postFooter.appendChild(date);

            // Only show buttons for the post owner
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

                const postActions = document.createElement("div");
                postActions.className = "post-actions";

                postActions.append(editButton, deleteButton);
                postFooter.appendChild(postActions);
            }

            postCard.appendChild(postFooter);


            // Comments section
            const commentsSection = document.createElement("div");
            commentsSection.className = "comments-section";

            const commentsHeading = document.createElement("h4");
            commentsHeading.textContent = "Comments";

            const commentsContainer = document.createElement("div");
            commentsContainer.className = "comments-container";

            commentsSection.append(commentsHeading, commentsContainer);


            // Add comment form
            const commentForm = document.createElement("form");
            commentForm.className = "comment-form";

            const commentInput = document.createElement("input");
            commentInput.type = "text";
            commentInput.placeholder = "Write a comment...";
            commentInput.required = true;

            const commentButton = document.createElement("button");
            commentButton.type = "submit";
            commentButton.textContent = "Comment";

            const commentMessage = document.createElement("p");

            commentForm.append(
                commentInput,
                commentButton,
                commentMessage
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

            commentsSection.appendChild(commentForm);
            postCard.appendChild(commentsSection);

            postsContainer.appendChild(postCard);

            await loadComments(
                post,
                commentsContainer,
                currentUser
            );
        }

        // Display pagination after rendering all posts
        displayPagination();

    } catch (error) {
        postsMessage.textContent = error.message;
    }
}


// Load comments for one post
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

            // Comment footer: date and action buttons
            const commentFooter = document.createElement("div");
            commentFooter.className = "comment-footer";

            commentFooter.appendChild(commentDate);

            // Only show buttons for the comment owner
            if (comment.user_id === currentUser.user_id) {
                const editButton = document.createElement("button");
                editButton.textContent = "Edit";
                editButton.className = "edit-button";

                editButton.addEventListener("click", async function () {
                    await editComment(
                        comment,
                        post,
                        commentsContainer,
                        currentUser
                    );
                });

                const deleteButton = document.createElement("button");
                deleteButton.textContent = "Delete";
                deleteButton.className = "delete-button";

                deleteButton.addEventListener("click", async function () {
                    await deleteComment(
                        comment.comment_id,
                        post,
                        commentsContainer,
                        currentUser
                    );
                });

                const commentActions = document.createElement("div");
                commentActions.className = "comment-actions";

                commentActions.append(editButton, deleteButton);
                commentFooter.appendChild(commentActions);
            }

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


// Edit comment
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


// Delete comment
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


// Edit post
async function editPost(post) {
    const updatedContent = prompt("Edit your post:", post.content);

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
        await loadPosts();

    } catch (error) {
        alert(error.message);
    }
}


// Delete post
async function deletePost(postId) {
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

        await loadPosts();

    } catch (error) {
        alert(error.message);
    }
}


// Create post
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
        await apiRequest(
            "/posts",
            "POST",
            { content },
            true
        );

        message.textContent = "Post created successfully!";
        message.style.color = "green";

        createPostForm.reset();

        // Return to first page after creating a post
        currentPage = 1;

        await loadPosts();

    } catch (error) {
        message.textContent = error.message;
        message.style.color = "red";
    }
});


loadPosts();
