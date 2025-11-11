<template>
  <div class="home-view">
    <h1>Welcome to WebPilot Demo</h1>
    <p class="subtitle">Experience browser automation with Vue 3</p>
    
    <div class="info-card">
      <h2>Features</h2>
      <ul>
        <li>📊 Users and Blogs Management</li>
        <li>💬 AI-powered Chat Interface</li>
        <li>🤖 WebPilot Automation</li>
        <li>⚡ Real-time Form Filling</li>
      </ul>
    </div>

    <div class="actions">
      <router-link to="/dashboard" class="btn-primary">Go to Dashboard</router-link>
    </div>
  </div>
</template>

<script setup lang="ts">
// Component logic
</script>

<style scoped>
.home-view {
  text-align: center;
}

h1 {
  color: #333;
  font-size: 2.5rem;
  margin-bottom: 1rem;
}

.subtitle {
  color: #666;
  font-size: 1.2rem;
  margin-bottom: 3rem;
}

.info-card {
  background: #f9fafb;
  padding: 2rem;
  border-radius: 8px;
  margin-bottom: 2rem;
  text-align: left;
}

.info-card h2 {
  color: #667eea;
  margin-bottom: 1rem;
}

.info-card ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.info-card li {
  color: #666;
  line-height: 1.8;
  margin-bottom: 0.5rem;
}

.actions {
  display: flex;
  justify-content: center;
  gap: 1rem;
}

.btn-primary {
  background: #667eea;
  color: white;
  padding: 1rem 2rem;
  border-radius: 8px;
  text-decoration: none;
  font-weight: 600;
  transition: all 0.2s;
  display: inline-block;
}

.btn-primary:hover {
  background: #5568d3;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}
</style>
