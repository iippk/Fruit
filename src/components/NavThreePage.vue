<template>
  <div class="page-content">
    <div class="form-container">
      <form @submit.prevent="submitForm">
        <div class="form-group">
          <label for="schemeName">方案名称:</label>
          <input v-model="scheme.schemeName" type="text" id="schemeName" required :class="{'is-invalid': errors.schemeName}"/>
        </div>

        <div class="form-group">
          <label for="description">方案描述:</label>
          <textarea v-model="scheme.description" id="description" required :class="{'is-invalid': errors.description}"></textarea>
        </div>

        <div class="form-group">
          <label for="xaxis">X轴值:</label>
          <input v-model.number="scheme.xaxis" type="number" id="xaxis" required :class="{'is-invalid': errors.xaxis}"/>
        </div>

        <div class="form-group">
          <label for="yaxis">Y轴值:</label>
          <input v-model.number="scheme.yaxis" type="number" id="yaxis" required :class="{'is-invalid': errors.yaxis}"/>
        </div>

        <div class="form-group">
          <label for="conveyorSpeed">传送带速度:</label>
          <input v-model.number="scheme.conveyorSpeed" type="number" id="conveyorSpeed" required :class="{'is-invalid': errors.conveyorSpeed}"/>
        </div>

        <div class="form-group">
          <label for="xaxisSpeed">X轴速度:</label>
          <input v-model.number="scheme.xaxisSpeed" type="number" id="xaxisSpeed" required :class="{'is-invalid': errors.xaxisSpeed}"/>
        </div>

        <div class="form-group">
          <label for="yaxisSpeed">Y轴速度:</label>
          <input v-model.number="scheme.yaxisSpeed" type="number" id="yaxisSpeed" required :class="{'is-invalid': errors.yaxisSpeed}"/>
        </div>

        <div class="form-group">
          <button type="submit" :disabled="isSubmitting">保存方案</button>
        </div>

        <div v-if="isSubmitting" class="loading-indicator">正在保存...</div>
      </form>
      <!-- 表单结束 -->
    </div>

    <!-- 右边区域显示已新增的方案 -->
    <div class="scheme-list-container">
      <div v-if="schemes.length === 0" class="no-schemes-message">
        当前没有任何方案。
      </div>
      <ul class="scheme-list">
        <li v-for="scheme in pagedSchemes" :key="scheme.schemeID" class="scheme-item" >
          <div class="scheme-info">
            <!-- <p><strong>方案ID:</strong> {{ scheme.schemeID }}</p> -->
            <p><strong>方案名称:</strong> {{ scheme.schemeName }}</p>
            <p><strong>描述:</strong> {{ scheme.description }}</p>
            <p><strong>X轴值:</strong> {{ scheme.xaxis }}</p>
            <p><strong>Y轴值:</strong> {{ scheme.yaxis }}</p>
            <p><strong>传送带速度:</strong> {{ scheme.conveyorSpeed }}</p>
            <p><strong>X轴速度:</strong> {{ scheme.xaxisSpeed }}</p>
            <p><strong>Y轴速度:</strong> {{ scheme.yaxisSpeed }}</p>
          </div>
          <div class="action-buttons">
            <button @click="editScheme(scheme)" >修改</button>
            <button @click="deleteScheme(scheme.schemeID)">删除</button>
          </div>
        </li>
      </ul>
      <div class="pagination">
      <button @click="prevPage" :disabled="currentPage === 1">上一页</button>
      <span class="page-info">
        第 <span class="current-page">{{ currentPage }}</span> 页
      </span>
      <button @click="nextPage" :disabled="currentPage === totalPages">下一页</button>
    </div>
    </div>
  </div>
</template>


<script>
import axios from 'axios';

export default {
  name: 'NavThreePage',
  data() {
    return {
      msg: '',
      data: '初始数据',
      currentPage: 1, // 当前页数
      itemsPerPage: 4,
      scheme: {
        schemeID:'',
        schemeName: '',
        description: '',
        xaxis: null,
        yaxis: null,
        conveyorSpeed: null,
        xaxisSpeed: null,
        yaxisSpeed: null,
      },
      isSubmitting: false,
      errors: {},
      schemes: [] // 用来存储已新增的方案列表
    };
  },
  computed: {
    totalPages() {
      return Math.ceil(this.schemes.length / this.itemsPerPage);
    },
    pagedSchemes() {
      const start = (this.currentPage - 1) * this.itemsPerPage;
      const end = start + this.itemsPerPage;
      return this.schemes.slice(start, end);
    }
  },
  methods: {
    async submitForm() {
    this.errors = {};
    if (this.isFormValid()) {
      for (let i = 0; i < this.schemes.length; i++) {
        if (this.schemes[i].schemeName === this.scheme.schemeName) {
          alert('方案名称已经存在，请使用其他名称');
          return; // 如果重复，直接返回，阻止提交
        }
      }
    try {
      this.isSubmitting = true; // 开始提交，禁用按钮
      let url = 'http://localhost:8081/999/schemes';
      let method = 'post';
      // 判断是否是修改操作，如果有 id 则执行 PUT 请求
      if (this.scheme.schemeID) {
        url = 'http://localhost:8081/999/schemes'; // 修改方案的 URL
        method = 'put'; // 修改操作使用 PUT 请求
      }
      const response = await axios({
        method: method,
        url: url,
        data: this.scheme,
        headers: {
          'Content-Type': 'application/json'
        }
      });
      console.log(this.scheme)
      // 检查响应状态
      if (response.data.code === 20011||response.data.code === 20031) {
        alert('保存成功！');
        this.getSchemes(); // 获取所有方案，刷新列表

        this.resetForm(); // 清空表单数据
      } else {
        alert(response.data.msg || '保存失败');
      }
    } catch (error) {
      console.error(error);
      alert('请求失败，请稍后再试');
    } finally {
      this.isSubmitting = false; // 恢复按钮可用
    }
  } else {
    alert('请确保所有字段都已填写');
  }
},
    // 表单验证
    isFormValid() {
    let isValid = true;
      // 简单验证字段是否为空
      for (const key in this.scheme) {
        // 跳过 id 字段
        if (key === 'schemeID') {
          continue; // 如果是 id 字段，跳过验证
        }
        if (this.scheme[key] === null || this.scheme[key] === '') {
          this.errors[key] = `${key}不能为空`;
          isValid = false; // 修正：字段为空时，设置表单为无效
    }
  }
  return isValid;
  },

    // 获取所有已新增的方案
    async getSchemes() {
      try {
        const response = await axios.get('http://localhost:8081/999/schemes');
        this.schemes = (response.data.data || []).reverse();
      } catch (error) {
        console.error(error);
        alert('获取方案列表失败');
      }
    },
    // 清空表单
    resetForm() {
      this.scheme = {
        schemeName: '',
        description: '',
        xaxis: null,
        yaxis: null,
        conveyorSpeed: null,
        xaxisSpeed: null,
        yaxisSpeed: null
      };
    },
    //编辑方案
    editScheme(scheme) {
      this.scheme = { ...scheme };  // 复制一份方案数据，避免直接修改原始数据
    },
    // 删除方案
    async deleteScheme(schemeID) {
      try {
        // console.log(schemeID);
        const confirmed = window.confirm("确定要删除此项数据吗?");
        if (!confirmed) {
          return;  
        }
        const response = await axios.delete(`http://localhost:8081/999/schemes/${schemeID}`);
        // console.log(response.data.code)
        if (response.data.code === 20021) {
          alert('删除成功');
          this.getSchemes(); // 删除后刷新方案列表
        } else {
          alert(response.data.msg || '删除失败');
        }
      } catch (error) {
        console.error(error);
        alert('请求失败，请稍后再试');
      }
    },
    prevPage() {
      if (this.currentPage > 1) {
        this.currentPage--;
      }
    },
    nextPage() {
      if (this.currentPage < this.totalPages) {
        this.currentPage++;
      }
    }
  },
  mounted() {
    this.getSchemes(); // 页面加载时获取所有方案
  }
};
</script>

<style scoped>


.page-content {
  border-radius: 40px;
  background-image: url('../assets/wallpaper.jpg');  
  background-size: cover;                   
  background-position: center;   
  display: flex;
  justify-content: space-between;
  gap: 10px;
  width: 96%; 
  height: 95%;
}

/* 左侧表单区域 */
.form-container {
  height: auto;
  padding-bottom: 40px;
  padding-left: 22px;
  /* /* padding-top: 20px; */
  width: 40%; 
}
form {
  max-width: 600px;
  height: 700px;
  margin: 20px auto;
  padding: 20px; 
  background-color: #fff;
  border-radius: 20px;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
}

.form-group {
  margin-bottom: 25px; 
  display: flex;
  align-items: center; 
  gap: 15px; 
}
label {
  margin-top: 20px;
  font-size: 1rem;
  color: #555;
  width: 30%; 
  text-align: right; 
}
input[type="text"],
input[type="number"],
textarea {
  width: 100%; 
  margin-top: 20px;
  margin-right: 30px;
  padding: 8px; 
  font-size: 1rem;
  border: 1px solid #ddd;
  border-radius: 10px;
  box-sizing: border-box;
  transition: border-color 0.3s;
}
input:focus,
textarea:focus {
  border-color: #4e90fd;
  outline: none;
}
.is-invalid {
  border-color: #e74c3c;
}
.is-invalid + .error-message {
  color: #e74c3c;
  font-size: 0.875rem;
  margin-top: 5px;
}


textarea {
  min-height: 80px; 
}


button[type="submit"] {
  margin-top: 30px;
  width: 100%;
  padding: 12px;
  /* margin-left:70px; */
  margin-left: 10px;
  margin-right: 10px;
  font-size: 1rem;
  background-color: #487dc9;
  color: white;
  border: none;
  border-radius: 50px;
  cursor: pointer;
  transition: background-color 0.3s;
}

button[type="submit"]:hover {
  background-color: #0056b3;
}

button[type="submit"]:disabled {
  background-color: #ccc;
  cursor: not-allowed;
}


.loading-indicator {
  text-align: center;
  font-size: 1.2rem;
  color: #4e90fd;
  margin-top: 20px;
}



/* 右侧方案列表 */
.scheme-list-container {
  /* margin-bottom: -30px; */
  margin-right: 20px;
  margin-top: 5px;
  width: 50%; 
  height: auto;
  /* margin-bottom: 20px; */
  /* margin-top: 3px; */
}

/* 方案项样式 */
.scheme-item {
  background-color: #ffffff;
  display: flex;
  /* margin-top: 50px; */
  flex-direction: row;
  align-items: center;
  padding: 30px;
  /* border: 1px solid #ccc; */
  border-radius: 20px;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
  gap: 20px;
}

/* 方案信息字段名称与参数排布 */
.scheme-info {
  
  display: grid;
  grid-template-columns: 1fr 1fr; 
  gap: 10px;
  width: 90%;
}

.scheme-info p {
  margin: 0;
  font-size: 14px;
  color: #555;
}

.scheme-info .field-name {
  text-align: left;
  font-weight: bold;
}

.scheme-info .field-value {
  text-align: left;
  color: #333;
}

.scheme-item .action-buttons {
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  gap: 10px;
  align-self: center;
}

.scheme-item .action-buttons button {
  padding: 8px 12px;
  font-size: 14px;
  cursor: pointer;
}

.scheme-item button {
  padding: 5px 10px;
  background-color: #487dc9;
  color: white;
  border: none;
  border-radius: 15px;
  cursor: pointer;
  display: inline-flex; /* 确保按钮内部文本和图标可以并排 */
  align-items: center; 
  justify-content: flex-start; /* 确保内容从左向右对齐 */
  text-align: left; 
  white-space: nowrap; /* 确保文本不换行 */
}

.scheme-item button:hover {
  background-color: #0056b3;
}

.scheme-list {
  
  list-style-type: none;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.scheme-list .no-schemes-message {
  color: #888;
  font-size: 14px;
}

.no-schemes-message {
  text-align: center;
  font-size: 16px;
  margin-top: 20px;
}

h2 {
  font-size: 20px;
  margin-bottom: 15px;
}

/* 弹出框样式 */
.modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: rgba(0, 0, 0, 0.5);
}

.modal-content {
  padding: 20px;
  background-color: white;
  border-radius: 8px;
  width: 300px;
  text-align: center;
}
.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  margin-top: 20px;
  gap: 10px;
}
.pagination button {
  border-radius: 20px;
  padding: 5px 15px;
  font-size: 14px;
  cursor: pointer;
  border-radius: 4px;
  background-color: #487dc9;
  color: white;
  border: none;
}
.pagination button:hover{
  background-color: #0056b3;
}
</style>
