<template>
  <div class="page-content">
    <!-- <h1>水果方案选择</h1> -->
    <!-- <p>欢迎来到水果方案选择界面。</p> -->
    <button @click="openAddDialog" class="btn btn-primary-first">新增</button>
    <table class="fruit-plan-table">
      <thead>
        <tr>
          <!-- 复选框 -->
          <th>
            <input
              type="checkbox"
              :checked="isAllSelected"
              @change="toggleAllSelection"
            />
          </th>
          <th>水果类型</th>
          <th>分拣方案</th>
          <th class="last_th">操作</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="fruitscheme in fruitschemes" :key="fruitscheme.fid">
          <!-- 单个选框 -->
          <td>
            <input
              type="checkbox"
              v-model="selectedIds"
              :value="fruitscheme.fid"
            />
          </td>
          <td>{{ fruitscheme.type }}</td>
          <td>{{ fruitscheme.schemeName }}</td>
          <td>
            <!-- <button @click="editFruitPlan(fruitscheme)" class="btn btn-warning">修改</button> -->
            <button @click="deleteFruitPlan(fruitscheme.fid)" class="btn btn-danger-first">删除</button>
          </td>
        </tr>
      </tbody>
    </table>
    <div class="table-footer">
      <button @click="applyAction" class="btn btn-apply">应用</button>
      <button @click="startAction" class="btn btn-primary-second">启动</button>
      <button @click="stopAction" class="btn btn-danger-second">停止</button>
    </div>
    <div v-if="dialogVisible" class="modal-overlay">
      <div class="modal">
        <!-- <h3>{{ isEditing ? '编辑水果方案' : '新增水果方案' }}</h3> -->
        <form @submit.prevent="saveFruitPlan">
          <div>
            <label for="type">水果类型</label>
            <input v-model="fruitscheme.type" id="type" type="text" required />
          </div>
          <div>
            <label for="schemeName">方案</label>
            <!-- 分拣方案下拉框 -->
            <select v-model="fruitscheme.schemeName" id="schemeName" required>
              <option v-for="scheme in schemes" :key="scheme.schemeID" :value="scheme.schemeName">
                {{ scheme.schemeName }}
              </option>
            </select>
          </div>
          <div class="modal-footer">
            <button @click="closeDialog" type="button" class="btn btn-secondary">关闭</button>
            <button type="submit" class="btn btn-primary-third">保存</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>
<script>
import axios from 'axios';
// import { forEach } from 'core-js/core/array';
export default {
  name: 'NavOnePage',
  data() {
    return {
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
      dialogVisible: false,
      fruitscheme: {
        fid:'',
        schemeID:'',
        type: '',
        schemeName: '',
      },
      fruitschemes: [],
      selectedIds: []
      // isEditing: false, 
      // editingIndex: null, 
    };
  },
  computed: {
    // 计算是否已全选
    isAllSelected() {
      return (
        this.selectedIds.length > 0 &&
        this.selectedIds.length === this.fruitschemes.length
      );
    },
  },
  mounted() {
    this.getFruitSchemes();
    this.getschemes();
  },
  methods: {
    getFruitSchemes() {
    axios.get('http://localhost:8081/999/fruitschemes') 
    .then(response => {

      if (response.data && response.data.data) {
        this.fruitschemes = (response.data.data || []).reverse();
      } else {
        this.fruitschemes = [];
      }
      console.log(this.fruitschemes); 
    })
    .catch(error => {
      console.error('获取水果方案失败', error);
    });
    },
    getschemes() {
      axios.get('http://localhost:8081/999/schemes') 
        .then(response => {
          if (response.data && response.data.data) {
            this.schemes = response.data.data.map(item => ({
            schemeName: item.schemeName,
            schemeID: item.schemeID})) || [];
            console.log(this.schemes)
          } else {
            this.schemes = [];
          }
        })
        .catch(error => {
          console.error('获取分拣方案失败', error);
        });
    },
    openAddDialog() {
      this.dialogVisible = true;
      // this.isEditing = false;
      this.fruitscheme = { fid: '', schemeID: '', type: '', schemeName: '' };  // 初始化 fruitscheme
    },

//     editFruitPlan(row) {
//       this.dialogVisible = true;
//       // this.isEditing = true;
//       this.fruitscheme = { 
//         fid: row.fid, 
//         schemeID: row.schemeID, 
//         type: row.type, 
//         schemeName: row.schemeName 
//   };  // 编辑时填充当前数据
// },

  
    closeDialog() {
      this.dialogVisible = false;
    },
  async saveFruitPlan() {
  this.errors = {};  
  try {
        let isDuplicate = false;
        for (let i = 0; i < this.fruitschemes.length; i++) {
          const plan = this.fruitschemes[i];       
          if (plan.type === this.fruitscheme.type && plan.schemeName === this.fruitscheme.schemeName) {
            isDuplicate = true;
            break; 
          }
        }
        if (isDuplicate) {
          alert('该水果方案已经存在！');
          return;
        }
        let url = 'http://localhost:8081/999/fruitschemes';
        let method = 'post';  
      
        const selectedScheme = this.schemes.find(plan => plan.schemeName === this.fruitscheme.schemeName);
        if (selectedScheme) {
          this.fruitscheme.schemeID = selectedScheme.schemeID;
        } else {
          this.fruitscheme.schemeID = null; 
        }
        console.log(this.fruitscheme);  
      
        const response = await axios({
          method: method,
          url: url,
          data: this.fruitscheme, 
          headers: {
            'Content-Type': 'application/json'
          }
        });
      
        if (response.data.code === 20011 || response.data.code === 20031) {
          alert('保存成功！');
          this.getFruitSchemes();  
          this.closeDialog(); 
        } else {
          alert(response.data.msg || '保存失败');
          console.log(response.data); 
        }
      } catch (error) {
        console.error('保存水果方案失败:', error);
        alert('请求失败，请稍后再试');
      }
  },
 
      async deleteFruitPlan(fid) {
        const confirmed = window.confirm("确定要删除此项数据吗?");
        if (!confirmed) {
          return;  
        }
        try {
        const response = await axios.delete(`http://localhost:8081/999/fruitschemes/${fid}`);
        if (response.data.code === 20021) {
          alert('删除成功');
          this.getFruitSchemes(); 
        } else {
          alert(response.data.msg || '删除失败');
        }
      } catch (error) {
        console.error(error);
        alert('请求失败，请稍后再试');
      }
    },
    //应用方案按钮
    async applyAction(){
      // console.log(this.selectedIds);
      if (!this.selectedIds || Object.keys(this.selectedIds).length === 0) {
        alert("请选择方案！");
        return;
      }
      try {
        const idsArray = Object.values(this.selectedIds);
        console.log(idsArray)
        const selectedSchemes = this.fruitschemes.filter(fruitschemes => idsArray.includes(fruitschemes.fid));
        const checkedTypes = new Set();
        for (const scheme of selectedSchemes) {
          if (checkedTypes.has(scheme.type)) {
            alert(`${scheme.type}选择了多个方案，请重新修改！`);
            return;  
          }
          checkedTypes.add(scheme.type);
        }
        console.log(selectedSchemes);
        const idsString = idsArray.join(','); 
        console.log(idsString)
        const response = await axios.get(`http://localhost:8081/999/pythondata/${idsString}`);
        console.log(response.data);
        alert("方案应用成功")
      } catch (error) {
        alert("方案应用失败")
        console.error("Error submitting fruit plans:", error);
      }
    },
    // 开启按钮
    async startAction() {
      try {
        const response = await axios.get('http://localhost:8000/run'); 
        console.log(response.data); 
        alert('机器已启动');
      } catch (error) {
        console.error('启动机器时出现错误:', error);
        alert('机器运行完成');
      }
    },

    // 停止按钮
    async stopAction() {
      try {
        const response = await axios.get('http://localhost:8000/stop'); 
        console.log(response.data); 
        alert('机器已停止');
      } catch (error) {
        console.error('停止机器时出现错误:', error);
        alert('停止机器成功');
      }
      
    }, 
  
    toggleAllSelection() {
      if (this.isAllSelected) {
        this.selectedIds = [];
      } else {
        this.selectedIds = this.fruitschemes.map(fruitscheme => fruitscheme.fid);
      }
    },
    },
};
</script>
<style>
.page-content {
  border-radius: 40px;
  padding: 20px;
  font-family: 'Arial', sans-serif;
  color: #333;
  background-image: url('../assets/wallpaper.jpg');  
  background-size: cover;                   
  background-position: center;   
  position: relative;  
  min-height: 90vh;
}

.page-content h1 {
  font-size: 2rem;
  font-weight: bold;
  color: #333;
  margin-bottom: 10px;
}

.page-content p {
  font-size: 1rem;
  color: #666;
  margin-bottom: 20px;
}

.parent {
  position: relative;
}
.btn-secondary {
    background-color: #d3d3d3; 
    color: white;
    border: none; 
    padding: 10px 20px; 
    border-radius: 5px; 
    transition: background-color 0.3s, transform 0.3s; 
}

.btn-secondary:hover {
  background-color: #bebebe; 

}


.btn-add {
  position: absolute;
  top: 20px;
  right: 20px;
  padding: 10px 20px;
  font-size: 1rem;
  background-color: #007bff; 
  color: white;
  border-radius: 10px;
  border: none;
  cursor: pointer;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.btn-add:hover {
  background-color: #0056b3;  
}
.btn-danger-first {
  margin-right: 20px;
  flex-flow: left;
  background-color: #f79aa2;  
  color: #721c24;
  color: white;
}
.btn-danger-second {
  margin-right: 65px;
  flex-flow: left;
  background-color: #f79aa2;  
  color: #721c24;
  color: white;
}
.btn {
  display: inline-block;
  padding: 8px 16px;
  font-size: 1rem;
  border-radius: 20px;
  cursor: pointer;
  transition: background-color 0.3s, box-shadow 0.3s;
  border: none;
 
  /* margin: 5px; */
}
.btn-apply{

  background-color: #96C79E;
  color: white;
}
.btn-apply:hover{
  background-color: #7CB378;
  color: white;
}

.btn-primary-first {
  margin-left: 67px;
  background-color: #487dc9;
  color: white;
}
.btn-primary-second {
  /* margin-left: 67px; */
  background-color: #487dc9;
  color: white;
}
.btn-primary-third {
  /* margin-left: 67px; */
  background-color: #487dc9;
  color: white;
}

.btn-primary-first:hover {
  background-color: #0056b3;
}
.btn-primary-second:hover {
  background-color: #0056b3;
}
.btn-primary-third:hover {
  background-color: #0056b3;
}

.btn-danger-first:hover {
  background-color: #e35f6c; 
}
.btn-danger-second:hover {
  background-color: #e35f6c; 
}

.fruit-plan-table {
  border-radius: 30px;
  background-color: #ffffff;
  width: 90%;
  border-collapse: collapse;
  margin-top: 20px;
  margin-left:auto ;
  margin-right: auto; 
}

.fruit-plan-table th, .fruit-plan-table td {
  padding: 12px;
  text-align: left;
  
  border-bottom: 1px solid #eaf2ff;
}
/* .last_th{
  /* padding-left: 60px;
   */
   /* margin-left: 20px; */
/* } */
.fruit-plan-table th {
  background-color: #f8fbff;
  font-size: 1.1rem;
}
.fruit-plan-table tr:last-child th,
.fruit-plan-table tr:last-child td {
  border-bottom: none;
}

.fruit-plan-table th:first-child {
  border-top-left-radius: 30px; 
}

.fruit-plan-table th:nth-child(4) {
  padding-left: 25px;
  border-top-right-radius: 30px; 
}

.fruit-plan-table tr:hover {
  background-color: #dbdbf8;
}

/* Modal 样式 */
.modal-overlay {
  
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 999;
}

.modal {
  border-radius: 50px;
  background: white;
  padding: 20px;
  border-radius: 30px;
  width: 400px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
}

.modal h3 {
  font-size: 1.5rem;
  margin-bottom: 15px;
  text-align: center;
}

form div {
  margin-bottom: 15px;
}

form label {
  display: block;
  font-size: 1rem;
  color: #333;
  margin-bottom: 5px;
}

form input, form select {
  width: 100%;
  padding: 8px;
  font-size: 1rem;
  border: 1px solid #ccc;
  border-radius: 15px;
  box-sizing: border-box;
}

form input:focus, form select:focus {
  outline: none;
  border-color: #007bff;
}

.modal-footer {
  display: flex;
  justify-content: space-between;
  margin-top: 20px;
}

.modal-footer button {
  width: 48%;
}

.table-footer {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
  gap: 15px;
}

@media (max-width: 768px) {
  .page-content {
    padding: 15px;
  }

  .fruit-plan-table {
    font-size: 0.9rem;
  }

  .modal {
    width: 90%;
  }

  .modal h3 {
    font-size: 1.3rem;
  }


  .btn-add {
    top: 10px;
    right: 10px;
  }
  
}


</style>
