<template>
  <div class="page-content">
    <h1>已完成分拣水果数量</h1>

      <!-- 四个小圆环进度条展示 -->
      <div class="sub-progress-container">
        <div v-for="(item, index) in topFruits" :key="index" class="sub-progress">
          <svg width="250" height="250" viewBox="0 0 120 120">
            <circle cx="60" cy="60" r="50" stroke="#ffffff" stroke-width="15" fill="none" />
            <circle
              :stroke="item.color"
              cx="60"
              cy="60"
              r="50"
              stroke-width="15"
              fill="none"
              stroke-dasharray="314.16"
              :stroke-dashoffset="item.offset"
              class="progress-ring-circle"
            />
          </svg>
          <div class="sub-progress-number">{{ item.value }}/100个</div>
          <div class="sub-progress-label">{{ item.label }}</div>
        </div>
      </div>

      <!-- 新增的底部两个小模块 -->
      <div class="stats-container">
        <div class="stat-item" :style="{ backgroundColor: '#f1ec91' }">
          <div class="stat-label">历史记录数量</div>
          <div class="stat-value">{{ historyCount }}</div>
        </div>
        <div class="stat-item" :style="{ backgroundColor: '#ffcccc' }">
          <div class="stat-label">水果总类数量</div>
          <div class="stat-value">{{ fruitTypesCount }}</div>
        </div>
        <div class="stat-item" :style="{ backgroundColor: '#cceeff' }">
          <div class="stat-label">分拣方案数量</div>
          <div class="stat-value">{{ schemeCount }}</div>
        </div>
        <div class="stat-item" :style="{ backgroundColor: '#d0f6c4' }">
          <div class="stat-label">水果方案数量</div>
          <div class="stat-value">{{ fruitschemeCount }}</div>
        </div>
      </div>
    </div>
  </template>

  <script>
  import axios from 'axios'; 

  export default {
    name: 'NavFourPage',
    data() {
      return {
        topFruits: [],  
        colorIndex: 0, 
        //colors: ['#ff8080', '#fff000', '#80c080', '#4db7ff'], // 红，黄，绿,蓝
        colors: ['#4db7ff', '#ff8080', '#ff8080', '#80c080','#80c080'], // 红，黄，绿,蓝
        historyCount: 0, 
        fruitTypesCount: 0, 
        fruitschemeCount: 0,
        schemeCount: 0,
      };
    },
  mounted() {
      this.fetchFruitData();  
      this.fetchFruitSchemeData();
      this.fetchSchemeData();
     
  },
  created(){
      this.connectWebSocket();
  },
  methods: {
    
    fetchFruitData() {
      axios.get('http://localhost:8081/999/history') 
        .then((response) => {
          const data = response.data.data; 
          this.processFruitData(data);
          this.historyCount = data.length; 
          this.fruitTypesCount = new Set(data.map(item => item.fruitType)).size; 
        })
        .catch((error) => {
          console.error("获取水果数据失败：", error);
        });
    },
    fetchFruitSchemeData() {
      axios.get('http://localhost:8081/999/fruitschemes') 
        .then((response) => {
          const data = response.data.data; 
          this.fruitschemeCount = data.length; 
          // console.log(this.fruitschemeCount);
        })
        .catch((error) => {
          console.error("获取水果数据失败：", error);
        });
    },
    fetchSchemeData() {
      axios.get('http://localhost:8081/999/schemes') 
        .then((response) => {
          const data = response.data.data; 
          this.schemeCount = data.length; 
          console.log(this.schemeCount);
        })
        .catch((error) => {
          console.error("获取水果数据失败：", error);
        });
    },
    
    processFruitData(data) {
      
      const fruitCount = {};
      data.forEach(item => {
        const fruit = item.fruitType; 
        if (fruitCount[fruit]) {
          fruitCount[fruit] += 1;
        } else {
          fruitCount[fruit] = 1;
        }
      });

      
      const sortedFruits = Object.keys(fruitCount)
        .map(fruit => ({
          label: fruit,
          value: fruitCount[fruit],
          color: this.getProgressColor(), // 使用循环颜色
          offset: 314.16, // 初始 offset 设置为最大值
        }))
        .sort((a, b) => b.value - a.value) // 按数量排序
        .slice(0, 4); // 取前四个水果

      // 将排序后的水果数据赋值给 topFruits
      this.topFruits = sortedFruits;

      // 强制 Vue 完成 DOM 更新后再触发动画
      this.$nextTick(() => {
        this.triggerProgressAnimation(); // 触发进度动画
      });
    },

    // 循环返回四个固定的颜色
    getProgressColor() {
      const color = this.colors[this.colorIndex];
      this.colorIndex = (this.colorIndex + 1) % this.colors.length; // 循环索引
      return color;
    },

    // 触发进度环动画
    triggerProgressAnimation() {
      this.topFruits.forEach(item => {
        // 使用 setTimeout 使得动画延迟开始
        setTimeout(() => {
          item.offset = 314.16 - (314.16 * Math.min(item.value, 100) / 100);
        }, 100);
      });
    },
    connectWebSocket() {
      this.socket = new WebSocket('ws://localhost:8081/wsj');
      
      this.socket.onopen = () => {
        console.log('WebSocket连接成功');
      };
      
      this.socket.onmessage = (event) => {
        if (event.data === 'refresh') {
          this.fetchFruitData();
          this.fetchFruitSchemeData();
          this.fetchSchemeData() ;
        }
      };
    },
  },
};
</script>

<style scoped>
.page-content {
  padding: 20px;
  text-align: center;
}
h1{
  color: #727577;
  margin-bottom: 40px;
}

.sub-progress-container {
  display: flex;
  justify-content: space-around;
  margin-bottom: 30px;
}

.sub-progress {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.sub-progress-number {
  font-size: 20px;
  margin-top: 10px;
}

.sub-progress-label {
  font-size: 18px;
  color: #888;
}

.stats-container {
  display: flex;
  justify-content: space-around;
  margin-top: 40px;
}

.stat-item {
  margin-top: 40px;
  width: 200px;
  height: 200px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  border-radius: 25%; 
  font-weight: bold;
  font-size: 14px;
  transition: all 0.5s ease; 
  cursor: pointer;
}


.stat-item:nth-child(1) {
  box-shadow: 20px 20px 15px rgba(255, 240, 0, 0.4);
}

.stat-item:nth-child(2) {
  box-shadow: 20px 20px 15px rgba(255, 128, 128, 0.3);
}

.stat-item:nth-child(3) {
  box-shadow: 20px 20px 15px rgba(77, 183, 255, 0.4);
}

.stat-item:nth-child(4) {
  box-shadow: 20px 20px 15px rgba(128, 192, 128, 0.4);
}


.stat-item:hover {
  transform: translateY(-10px);
  box-shadow: 0px 20px 30px rgba(0, 0, 0, 0.2); 
}


.stat-item:nth-child(1):hover {
  background-color: rgba(255, 240, 0, 0.1); 
  box-shadow: 0px 20px 30px rgba(255, 240, 0, 0.6); 
}

.stat-item:nth-child(2):hover {
  background-color: rgba(255, 128, 128, 0.1); 
  box-shadow: 0px 20px 30px rgba(255, 128, 128, 0.6);
}

.stat-item:nth-child(3):hover {
  background-color: rgba(77, 183, 255, 0.1); 
  box-shadow: 0px 20px 30px rgba(77, 183, 255, 0.6); 
}

.stat-item:nth-child(4):hover {
  background-color: rgba(128, 192, 128, 0.1); 
  box-shadow: 0px 20px 30px rgba(128, 192, 128, 0.6);
}



.stat-label {
  font-size: 20px;
  color: #fff;
}

.stat-value {
  font-size: 80px;
  color: #fff;
}

/* 添加进度环动画 */
.progress-ring-circle {
  transition: stroke-dashoffset 1s ease-in-out; /* 动画持续2秒 */
  transform-origin: center; /* 以圆心为原点 */
  transform: rotate(-90deg); /* 旋转 -90度，让起始点在 12 点钟位置 */
}
</style>
