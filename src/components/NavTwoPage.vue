<template>
  <div class="page-content">

    <!-- 搜索框 -->
    <div class="search-filters">
      <input
        v-model="searchType"
        placeholder="搜索水果类型"
        class="search-input"
      />
      <input
        v-model="searchSchemeName"
        placeholder="搜索分拣方案"
        class="search-input"
      />
      <button class="clear-btn" @click="clearSearchRecords">删除全部记录</button>
    </div>
    

    <table class="history-table">
      <thead>
        <tr>
          <th>记录ID</th>
          <th>水果类型</th>
          <th>分拣方案</th>
          <th>记录时间</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="record in pagedSchemes" :key="record.historyID">
          <td>{{ record.historyID }}</td>
          <td>{{ record.fruitType }}</td>
          <td>{{ record.schemeName }}</td>
          <td>{{ record.createdAt }}</td>
        </tr>
      </tbody>
    </table>

    <div class="pagination">
      <button @click="prevPage" >上一页</button>
      <span class="page-info">
        第 <span class="current-page">{{ currentPage }}</span> 页 / 共
        <span>{{ totalPages }}</span> 页
      </span>
      <button @click="nextPage" >下一页</button>
    </div>

  </div>
</template>

<script>
import axios from 'axios';

export default {
  name: 'NavTwoPage',
  data() {
    return {
      currentPage: 1, 
      itemsPerPage: 11, 
      searchType: '', 
      searchSchemeName: '', 
      sortinghistory: [] ,
      socket: null,
    };
  },
  
  computed: {
    // 过滤后的记录
    filteredRecords() {
      return this.sortinghistory.filter(record => {
        return (
          (this.searchType === '' || record.fruitType.includes(this.searchType)) &&
          (this.searchSchemeName === '' || record.schemeName.includes(this.searchSchemeName))
        );
      });
    },

    totalPages() {
      return Math.ceil(this.filteredRecords.length / this.itemsPerPage);
    },

    pagedSchemes() {
      const start = (this.currentPage - 1) * this.itemsPerPage;
      const end = start + this.itemsPerPage;
      return this.filteredRecords.slice(start, end);
    }
  },
  
  created() {
    this.fetchSortingHistory();
    this.connectWebSocket();
  },
  mounted() {
      this.fetchSortingHistory();
  //     setInterval(() => {
  //   this.fetchSortingHistory();
  // }, 1000);
  },
  methods: {
    // 获取历史记录
    fetchSortingHistory() {
      axios
        .get('http://localhost:8081/999/history') 
        .then(response => {
          this.sortinghistory = (response.data.data || []).reverse();
          // console.log("更新后的排序历史:", this.sortinghistory);
        })
        .catch(error => {
          console.error("获取历史记录失败:", error);
        });
    },
    async clearSearchRecords() {
      const confirmed = window.confirm("确定要清除全部历史记录吗?");
        if (!confirmed) {
          return;  
        }
      try {
        const idsToDelete = this.sortinghistory.map(record => record.historyID).join(',');
        console.log(idsToDelete);
        const response = await axios.delete(`http://localhost:8081/999/history?ids=${idsToDelete}`);
        
        if (response.data.code === 20011) {
          alert('历史记录已清除！');
          this.fetchSortingHistory();
        } else {
          alert('清除失败，请稍后再试。');
        }
      } catch (error) {
        console.error('清除搜索记录时出错:', error);
        alert('请求失败，请检查网络连接。');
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
    },
    connectWebSocket() {
      this.socket = new WebSocket('ws://localhost:8081/ws');
      
      this.socket.onopen = () => {
        console.log('WebSocket连接成功');
      };
      
      this.socket.onmessage = (event) => {
        if (event.data === 'refresh') {
          this.fetchSortingHistory();
        }
      };
    },
  }
};
</script>

<style scoped>
/* 分页按钮样式 */
.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  margin-top: 20px;
  gap: 20px;
}

.pagination button {
  padding: 8px 16px;
  font-size: 16px;
  cursor: pointer;
  border: 1px solid #ddd;
  border-radius: 5px;
  background-color: #4e90fd;
  color: white;
  transition: background-color 0.3s;
}

.pagination button:hover {
  background-color: #357ae8;
}

.pagination button:disabled {
  background-color: #ccc;
  cursor: not-allowed;
}

.page-info {
  font-size: 16px;
}
</style>


<style scoped>
.page-content {
  border-radius: 40px;
  padding-left: 80px;
  padding-right:100px;
  padding-top: 20px;
  font-family: Arial, sans-serif;
  background-image: url('../assets/wallpaper.jpg');  
  background-size: cover;                   
  background-position: center;               
  min-height: 730px;
}

h1 {
  font-size: 28px;
  margin-bottom: 15px;
  color: #1a73e8;
}

p {
  font-size: 18px;
  color: #555;
  margin-bottom: 20px;
}

.search-filters {
  display: flex;
  gap: 10px;
  margin-top: 30px;
  margin-right: 20px;
  margin-bottom: 30px;
  
}

.search-input {
  padding: 10px 12px;
  border: 1px solid #1a73e8;
  border-radius: 20px;
  width: 200px;
  outline: none;
  transition: box-shadow 0.3s ease;
}

.search-input:focus {
  box-shadow: 0 0 5px rgba(26, 115, 232, 0.5);
  border-color: #1a73e8;
}

.history-table {
  width: 100%;
  border-collapse: collapse;
  margin-top: 10px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1); 
}

.history-table th,
.history-table td {
  padding: 12px 15px;
  border: 1px solid #e0e0e0;
  text-align: left;
  font-size: 16px;
}

.history-table th {
  background-color: #487dc9; 
  color: #ffffff;
  font-weight: bold;
  text-transform: uppercase;
}

.history-table td {
  background-color: #ffffff;
  color: #333;
}

.history-table tr:hover td {
  background-color: #edf2fa; 
}

.history-table tr:nth-child(even) td {
  background-color: #f8f9fa; 
}

.history-table th:first-child,
.history-table td:first-child {
  border-top-left-radius: 6px;
}

.history-table th:last-child,
.history-table td:last-child {
  border-top-right-radius: 6px;
}

.button-primary {
  background-color: #1a73e8;
  color: #fff;
  padding: 10px 20px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  transition: background-color 0.3s ease;
}

.button-primary:hover {
  background-color: #1669c1;
}
.page-content {
  position: relative; 
  padding-bottom: 50px; 
}

.pagination {
  margin-bottom: 20px;
  position: absolute;
  bottom: 10px; 
  left: 50%;
  transform: translateX(-50%); 
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 20px;
}

.pagination button {
  padding: 5px 15px;
  font-size: 14px;
  cursor: pointer;
  border: 1px solid #ddd;
  border-radius: 5px;
  background-color: #487dc9;
  color: white;
  transition: background-color 0.3s;
}

.pagination button:hover {
  background-color: #0056b3;
}


.page-info {
  font-size: 14px;
}
.clear-btn {
  margin-left: 30px;
  padding: 5px 15px;
  background-color: #e05a68; 
  color: white;
  border: none;
  cursor: pointer;
  border-radius: 20px;
}

.clear-btn:hover {
  background-color: #f0253a; 
}
</style>
