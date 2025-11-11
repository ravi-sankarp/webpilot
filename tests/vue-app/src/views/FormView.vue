<template>
    <div class="dashboard-container" :class="{ 'chat-open': showChat }">
        <!-- Sidebar -->
        <aside class="sidebar">
            <div class="sidebar-header">
                <h2>WebPilot Demo</h2>
            </div>
            <nav class="sidebar-nav">
                <button
                    v-for="item in navItems"
                    :key="item.id"
                    @click="goToPage(item.id)"
                    :class="['nav-item', { active: isCurrentPage(item.id) }]"
                >
                    {{ item.icon }} {{ item.label }}
                </button>
            </nav>
        </aside>

        <!-- Main Content -->
        <main class="main-content">
            <!-- Users Page -->
            <div v-if="isCurrentPage('users')" class="page">
                <div class="page-header">
                    <h1>Users Management</h1>
                    <button @click="openAddUserModal" class="btn-primary" id="addUserBtn">+ Add User</button>
                </div>

                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Date of Birth</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="user in users" :key="user.id">
                            <td>{{ user.name }}</td>
                            <td>{{ user.email }}</td>
                            <td>{{ user.dob }}</td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <!-- Blogs Page -->
            <div v-if="isCurrentPage('blogs')" class="page">
                <div class="page-header">
                    <h1>Blogs Management</h1>
                    <button @click="openAddBlogModal" class="btn-primary" id="addBlogBtn">+ Add Blog</button>
                </div>

                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Tags</th>
                            <th>Content Preview</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="blog in blogs" :key="blog.id">
                            <td>{{ blog.name }}</td>
                            <td><span class="tags">{{ blog.tags.join(', ') }}</span></td>
                            <td class="content-preview">{{ blog.content.substring(0, 50) }}...</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </main>

        <!-- Add User Modal -->
        <div v-if="showAddUserModal" class="modal-overlay" @click.self="closeAddUserModal">
            <div class="modal">
                <div class="modal-header">
                    <h2>Add New User</h2>
                    <button @click="closeAddUserModal" class="close-btn">&times;</button>
                </div>
                <form @submit.prevent="submitAddUser" class="modal-form">
                    <div class="form-group">
                        <label for="userName">Name</label>
                        <input id="userName" v-model="newUser.name" type="text" placeholder="Full name" required />
                    </div>
                    <div class="form-group">
                        <label for="userEmail">Email</label>
                        <input id="userEmail" v-model="newUser.email" type="email" placeholder="email@example.com"
                            required />
                    </div>
                    <div class="form-group">
                        <label for="userDob">Date of Birth</label>
                        <input id="userDob" v-model="newUser.dob" type="date" required />
                    </div>
                    <div class="modal-actions">
                        <button type="button" @click="closeAddUserModal" class="btn-secondary">Cancel</button>
                        <button type="submit" class="btn-primary" id="submitUserBtn">Add User</button>
                    </div>
                </form>
            </div>
        </div>

        <!-- Add Blog Modal -->
        <div v-if="showAddBlogModal" class="modal-overlay" @click.self="closeAddBlogModal">
            <div class="modal">
                <div class="modal-header">
                    <h2>Add New Blog</h2>
                    <button @click="closeAddBlogModal" class="close-btn">&times;</button>
                </div>
                <form @submit.prevent="submitAddBlog" class="modal-form">
                    <div class="form-group">
                        <label for="blogName">Name</label>
                        <input id="blogName" v-model="newBlog.name" type="text" placeholder="Blog title" required />
                    </div>
                    <div class="form-group">
                        <label for="blogTags">Tags (comma-separated)</label>
                        <input id="blogTags" v-model="newBlog.tagsInput" type="text" placeholder="tag1, tag2, tag3"
                            required />
                    </div>
                    <div class="form-group">
                        <label for="blogContent">Content</label>
                        <textarea id="blogContent" v-model="newBlog.content" placeholder="Blog content..." rows="4"
                            required></textarea>
                    </div>
                    <div class="modal-actions">
                        <button type="button" @click="closeAddBlogModal" class="btn-secondary">Cancel</button>
                        <button type="submit" class="btn-primary" id="submitBlogBtn">Add Blog</button>
                    </div>
                </form>
            </div>
        </div>

        <!-- Chat Button -->
        <button @click="toggleChat" class="chat-button" id="chatButton">
            💬
        </button>

        <!-- Chat Panel -->
        <div v-if="showChat" class="chat-panel open">
            <div class="chat-header">
                <h3>AI Assistant</h3>
                <button @click="toggleChat" class="close-btn">&times;</button>
            </div>
            <div class="chat-messages">
                <div v-for="(msg, index) in chatMessages" :key="index" :class="['message', msg.role]">
                    <div class="message-content">{{ msg.content }}</div>
                </div>
            </div>
            <div class="chat-input-area">
                <input v-model="chatInput" type="text" placeholder="Type your command..." @keyup.enter="sendMessage"
                    id="chatInput" />
                <button @click="sendMessage" class="btn-send" title="Send">
                    ➤
                </button>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { webpilot } from '../../../../dist/index'

const router = useRouter()
const route = useRoute()

// Navigation
const navItems = [
    { id: 'users', label: 'Users', icon: '👥' },
    { id: 'blogs', label: 'Blogs', icon: '📝' }
]

const isCurrentPage = (page: string) => {
    if (page === 'users') return route.name === 'users' || (route.name === 'dashboard' && route.path === '/')
    if (page === 'blogs') return route.name === 'blogs'
    return false
}

const goToPage = (page: string) => {
    if (page === 'users') router.push('/users')
    if (page === 'blogs') router.push('/blogs')
}

// Users
const users = ref([
    { id: 1, name: 'John Doe', email: 'john@example.com', dob: '1990-05-15' },
    { id: 2, name: 'Jane Smith', email: 'jane@example.com', dob: '1992-08-22' },
    { id: 3, name: 'Bob Johnson', email: 'bob@example.com', dob: '1988-03-10' }
])

const showAddUserModal = ref(false)
const newUser = ref({ name: '', email: '', dob: '' })

const openAddUserModal = () => {
    newUser.value = { name: '', email: '', dob: '' }
    showAddUserModal.value = true
}

const closeAddUserModal = () => {
    showAddUserModal.value = false
}

const submitAddUser = () => {
    if (newUser.value.name && newUser.value.email && newUser.value.dob) {
        users.value.push({
            id: users.value.length + 1,
            name: newUser.value.name,
            email: newUser.value.email,
            dob: newUser.value.dob
        })
        showAddUserModal.value = false
    }
}

// Blogs
const blogs = ref([
    {
        id: 1,
        name: 'Getting Started with WebPilot',
        tags: ['automation', 'testing', 'webpilot'],
        content: 'Learn how to use WebPilot for browser automation...'
    },
    {
        id: 2,
        name: 'Vue 3 Best Practices',
        tags: ['vue', 'frontend', 'javascript'],
        content: 'Explore best practices for building Vue 3 applications...'
    },
    {
        id: 3,
        name: 'TypeScript Tips',
        tags: ['typescript', 'programming', 'tips'],
        content: 'Advanced TypeScript tips and tricks for better code...'
    }
])

const showAddBlogModal = ref(false)
const newBlog = ref({ name: '', tagsInput: '', content: '' })

const openAddBlogModal = () => {
    newBlog.value = { name: '', tagsInput: '', content: '' }
    showAddBlogModal.value = true
}

const closeAddBlogModal = () => {
    showAddBlogModal.value = false
}

const submitAddBlog = () => {
    if (newBlog.value.name && newBlog.value.tagsInput && newBlog.value.content) {
        blogs.value.push({
            id: blogs.value.length + 1,
            name: newBlog.value.name,
            tags: newBlog.value.tagsInput.split(',').map(t => t.trim()),
            content: newBlog.value.content
        })
        showAddBlogModal.value = false
    }
}

// Chat
const showChat = ref(false)
const chatMessages = ref<Array<{ role: 'user' | 'assistant'; content: string }>>([
    { role: 'assistant', content: 'Hello! I can help you manage users and blogs. Try saying "create user" or "add blog".' }
])
const chatInput = ref('')

const toggleChat = () => {
    showChat.value = !showChat.value
}

const sendMessage = async () => {
    if (!chatInput.value.trim()) return

    const userMessage = chatInput.value
    chatMessages.value.push({ role: 'user', content: userMessage })
    chatInput.value = ''

    // Process the message with WebPilot
    try {
        const lowerMessage = userMessage.toLowerCase()

        if (lowerMessage.includes('create user') || lowerMessage.includes('add user')) {
            chatMessages.value.push({
                role: 'assistant',
                content: 'Creating a user for you... 🚀'
            })
            await automateAddUser()
        } else if (lowerMessage.includes('add blog') || lowerMessage.includes('create blog')) {
            chatMessages.value.push({
                role: 'assistant',
                content: 'Creating a blog for you... 🚀'
            })
            await automateAddBlog()
        } else {
            chatMessages.value.push({
                role: 'assistant',
                content: 'Try saying "create user" or "add blog" to automate actions!'
            })
        }
    } catch (error) {
        chatMessages.value.push({
            role: 'assistant',
            content: `Error: ${error instanceof Error ? error.message : 'Unknown error'}`
        })
    }
}

const automateAddUser = async () => {
    try {
        webpilot.config({ router, log: true })

        // Navigate to users page
        await webpilot.navigate('/users')

        // Click add user button
        await webpilot.get('#addUserBtn').click()
        await webpilot.wait(300)

        // Fill user form
        await webpilot.get('#userName').type('Alice Wonder')
        await webpilot.get('#userEmail').type('alice@example.com')
        await webpilot.get('#userDob').type('1995-12-08')

        // Submit
        await webpilot.get('#submitUserBtn').click()

        chatMessages.value.push({
            role: 'assistant',
            content: 'User created successfully! ✅'
        })
    } catch (error) {
        throw error
    }
}

const automateAddBlog = async () => {
    try {
        webpilot.config({ router, log: true })

        // Navigate to blogs page
        await webpilot.navigate('/blogs')

        // Click add blog button
        await webpilot.get('#addBlogBtn').click()
        await webpilot.wait(300)

        // Fill blog form
        await webpilot.get('#blogName').type('WebPilot Advanced Guide')
        await webpilot.get('#blogTags').type('webpilot, automation, advanced')
        await webpilot.get('#blogContent').type('This is an advanced guide to mastering WebPilot automation in your Vue 3 applications.')

        // Submit
        await webpilot.get('#submitBlogBtn').click()

        chatMessages.value.push({
            role: 'assistant',
            content: 'Blog created successfully! ✅'
        })
    } catch (error) {
        throw error
    }
}

onMounted(() => {
    ;(window as any).__VUE_ROUTER__ = router
})
</script>

<style scoped>
* {
    box-sizing: border-box;
}

.dashboard-container {
    display: flex;
    height: 100vh;
    background: #f5f5f5;
    transition: margin-right 0.3s ease;
}

.dashboard-container.chat-open {
    margin-right: 400px;
}

/* Sidebar */
.sidebar {
    width: 250px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    padding: 0;
    display: flex;
    flex-direction: column;
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.sidebar-header {
    padding: 2rem 1.5rem;
    border-bottom: 2px solid rgba(255, 255, 255, 0.2);
}

.sidebar-header h2 {
    margin: 0;
    font-size: 1.5rem;
}

.sidebar-nav {
    flex: 1;
    display: flex;
    flex-direction: column;
    padding: 1rem 0;
}

.nav-item {
    padding: 1rem 1.5rem;
    border: none;
    background: none;
    color: rgba(255, 255, 255, 0.8);
    cursor: pointer;
    font-size: 1rem;
    text-align: left;
    transition: all 0.2s;
}

.nav-item:hover {
    background: rgba(255, 255, 255, 0.1);
    color: white;
}

.nav-item.active {
    background: rgba(255, 255, 255, 0.2);
    color: white;
    font-weight: 600;
    border-left: 4px solid white;
}

/* Main Content */
.main-content {
    flex: 1;
    padding: 2rem;
    overflow-y: auto;
}

.page {
    background: white;
    border-radius: 8px;
    padding: 2rem;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.page-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 2rem;
}

.page-header h1 {
    margin: 0;
    color: #333;
}

.data-table {
    width: 100%;
    border-collapse: collapse;
    margin-top: 1rem;
}

.data-table th {
    background: #f9fafb;
    padding: 1rem;
    text-align: left;
    font-weight: 600;
    color: #333;
    border-bottom: 2px solid #e5e7eb;
}

.data-table td {
    padding: 1rem;
    border-bottom: 1px solid #e5e7eb;
    color: #666;
}

.data-table tr:hover {
    background: #f9fafb;
}

.tags {
    display: inline-block;
    background: #e0e7ff;
    color: #667eea;
    padding: 0.25rem 0.75rem;
    border-radius: 4px;
    font-size: 0.875rem;
}

.content-preview {
    color: #999;
    font-size: 0.9rem;
}

/* Modal */
.modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
}

.modal {
    background: white;
    border-radius: 8px;
    box-shadow: 0 20px 25px rgba(0, 0, 0, 0.15);
    max-width: 500px;
    width: 90%;
}

.modal-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1.5rem;
    border-bottom: 1px solid #e5e7eb;
}

.modal-header h2 {
    margin: 0;
}

.close-btn {
    background: none;
    border: none;
    font-size: 1.5rem;
    cursor: pointer;
    color: #999;
}

.close-btn:hover {
    color: #333;
}

.modal-form {
    padding: 1.5rem;
}

.form-group {
    margin-bottom: 1.5rem;
}

.form-group label {
    display: block;
    margin-bottom: 0.5rem;
    font-weight: 500;
    color: #333;
}

.form-group input,
.form-group textarea {
    width: 100%;
    padding: 0.75rem;
    border: 2px solid #e5e7eb;
    border-radius: 6px;
    font-size: 1rem;
    font-family: inherit;
}

.form-group input:focus,
.form-group textarea:focus {
    outline: none;
    border-color: #667eea;
}

.modal-actions {
    display: flex;
    gap: 1rem;
    justify-content: flex-end;
    margin-top: 2rem;
}

/* Buttons */
.btn-primary,
.btn-secondary {
    padding: 0.75rem 1.5rem;
    border-radius: 6px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s;
    border: none;
    font-size: 1rem;
}

.btn-primary {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
}

.btn-primary:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.btn-secondary {
    background: #e5e7eb;
    color: #333;
}

.btn-secondary:hover {
    background: #d1d5db;
}

/* Chat */
.chat-button {
    position: fixed;
    bottom: 2rem;
    right: 2rem;
    width: 60px;
    height: 60px;
    border-radius: 50%;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    border: none;
    font-size: 1.5rem;
    cursor: pointer;
    box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
    transition: all 0.2s;
    z-index: 1400;
}

.chat-button:hover {
    transform: scale(1.1);
}

.chat-open .chat-button {
    display: none;
}

.chat-panel {
    position: fixed;
    top: 0;
    right: 0;
    width: 400px;
    height: 100vh;
    background: white;
    border-left: 1px solid #e5e7eb;
    box-shadow: -5px 0 40px rgba(0, 0, 0, 0.16);
    display: flex;
    flex-direction: column;
    z-index: 1500;
    transform: translateX(100%);
    transition: transform 0.3s ease;
}

.chat-panel.open {
    transform: translateX(0);
}

.chat-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1rem;
    border-bottom: 1px solid #e5e7eb;
}

.chat-header h3 {
    margin: 0;
}

.chat-messages {
    flex: 1;
    overflow-y: auto;
    padding: 1rem;
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
}

.message {
    display: flex;
    animation: fadeIn 0.3s ease-out;
}

@keyframes fadeIn {
    from {
        opacity: 0;
    }
    to {
        opacity: 1;
    }
}

.message.user {
    justify-content: flex-end;
}

.message.assistant {
    justify-content: flex-start;
}

.message-content {
    max-width: 80%;
    padding: 0.75rem 1rem;
    border-radius: 8px;
    word-wrap: break-word;
}

.message.user .message-content {
    background: #667eea;
    color: white;
}

.message.assistant .message-content {
    background: #f3f4f6;
    color: #333;
}

.chat-input-area {
    display: flex;
    gap: 0.5rem;
    padding: 1rem;
    border-top: 1px solid #e5e7eb;
}

.chat-input-area input {
    flex: 1;
    padding: 0.75rem;
    border: 2px solid #e5e7eb;
    border-radius: 6px;
    font-size: 1rem;
}

.chat-input-area input:focus {
    outline: none;
    border-color: #667eea;
}

.btn-send {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    border: none;
    padding: 0.75rem 1rem;
    border-radius: 6px;
    cursor: pointer;
    font-size: 1.2rem;
    transition: all 0.2s;
    display: flex;
    align-items: center;
    justify-content: center;
}

.btn-send:hover {
    transform: scale(1.05);
}

@media (max-width: 768px) {
    .dashboard-container {
        flex-direction: column;
    }

    .sidebar {
        width: 100%;
        height: auto;
    }

    .sidebar-nav {
        flex-direction: row;
    }

    .nav-item {
        flex: 1;
        text-align: center;
        border-left: none;
        border-bottom: 2px solid transparent;
    }

    .nav-item.active {
        border-left: none;
        border-bottom: 4px solid white;
    }

    .dashboard-container.chat-open {
        margin-right: 0;
    }

    .chat-panel {
        width: 100%;
        border-left: none;
        transform: translateY(100%);
    }

    .chat-panel.open {
        transform: translateY(0);
    }
}
</style>
