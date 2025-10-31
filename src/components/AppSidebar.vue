<template>
  <div class="navbar">
    <router-link to="/select">水果方案</router-link>
    <router-link to="/history">历史记录查询</router-link>
    <router-link to="/create">新增操作方案</router-link>
    <router-link to="/manual">手动操控机器</router-link>
  </div>
</template>


<script>
export default {
  name: 'AppSidebar',
};
</script>

<style scoped>
.page-content {
  padding-left: 270px; 
  padding-top: 20px;
  font-family: Arial, sans-serif;
  color: #333;  
}

h1 {
  font-size: 24px;
  margin-bottom: 10px;
}

p {
  font-size: 18px;
  color: #555;  
}
</style>
