<template>
  <div id="app">
    <div class="sidebar">
      <img src="./assets/main_logo.png" alt="Logo" class="sidebar-logo">
      <router-link to="/select" class="nav-link" active-class="active-link">
        <img src="./assets/logo001.png" alt="图标1" class="nav-icon">水果方案选择
      </router-link>
      <router-link to="/history" class="nav-link" active-class="active-link">
        <img src="./assets/logo002.png" alt="图标2" class="nav-icon">历史记录查询
      </router-link>
      <router-link to="/create" class="nav-link" active-class="active-link">
        <img src="./assets/logo003.png" alt="图标3" class="nav-icon">新增操作方案
      </router-link>
      <router-link to="/manual" class="nav-link" active-class="active-link">
        <img src="./assets/logo004.png" alt="图标4" class="nav-icon">分拣数据展示
      </router-link>
      <!-- 机械臂例图 -->
      <div class="version-image-container">
        <img src="./assets/pic_001.jpg" alt="机械臂例图" class="version-image">
      </div>
      <!-- 版本说明模块 -->
      <div class="version-info">
        
        <h3>版本说明</h3>
        <p>当前版本：1.1.0</p>
        <p>Copyright © 广轻工业 2024 备案号：粤ICP备10086号-4</p>
      </div>
    </div>
    
    <div class="content">
      <!-- 路由视图，显示对应路由的组件 -->
      <router-view></router-view>
    </div>
  </div>
</template>

<script>
export default {
  name: 'App',
}
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Dancing+Script:wght@400;700&display=swap');
@import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;700&display=swap');

#app {
  display: flex;
  height: 100vh;
}

.sidebar {
  width: 250px;
  background-color: #ffffff;
  color: white;
  padding-top: 30px;
  padding-left: 10px;
  position: fixed;
  height: 100%;
  top: 0;
  left: 0;
}

.sidebar-logo {
  margin-left: 50px;
  width: 50%;
  height: auto;
  margin-bottom: 20px;
}

.nav-link {
  display: flex;
  align-items: center;
  color: rgb(99, 98, 98);
  text-decoration: none;
  padding: 10px 20px;
  margin-bottom: 30px;
  border-radius: 30px;
  font-size: 22px;
  transition: background-color 0.3s;
  font-family: 'Roboto', sans-serif;
  font-weight: 600;
  padding-top: 10px;
}

.nav-link.active-link {
  background-color: #efecfb; 
}

.nav-link:hover {
  background-color: #efecfb;
}

.content {
  margin-left: 250px;
  padding: 20px;
  width: calc(100% - 250px);
  background-color: #fff;
  overflow-y: auto;
}

h1 {
  color: #34495e;
  font-size: 32px;
  font-family: 'Roboto', sans-serif;
}

p {
  color: #7f8c8d;
  font-size: 18px;
  font-family: 'Roboto', sans-serif;
}

.nav-icon {
  width: 20px;
  height: 20px;
  margin-right: 20px;
}
/* 版本信息 */
.version-info {
  border-radius: 30px;
  background-color: #dfe8f6;
  padding: 20px;
  text-align: center;
  width: 85%; 
  height: auto;
}

.version-info h3 {
  color: #918e8e;
  font-size: 20px;
  font-weight: bold;
  margin-bottom: 10px;
}

.version-info p {
  font-size: 13px;
  color: #726e6e;
  margin: 0 0;
}
/* 图片 */
.version-image-container {
  display: flex;
  justify-content: center;
  margin-bottom: 20px; 
}

.version-image {
  width: 162px; /* 控制图片的宽度 */
  height: auto; /* 高度自动，保持比例 */
}
</style>
