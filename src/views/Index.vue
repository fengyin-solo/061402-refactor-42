<template>
  <div class="island-container">
    <div class="island-header">
      <h1>🏝️ 海岛生存</h1>
      <p>在荒岛上建立你的生存基地</p>
    </div>
    
    <div class="island-main">
      <div class="stats-panel">
        <div class="stat-card" v-for="type in resourceTypes" :key="type">
          <div class="stat-icon">{{ getResourceInfo(type)?.icon }}</div>
          <div class="stat-content">
            <div class="stat-number">{{ resources[type] || 0 }}</div>
            <div class="stat-label">{{ getResourceInfo(type)?.name }}</div>
          </div>
        </div>
      </div>
      
      <div class="actions-panel">
        <h3>📋 可执行操作</h3>
        
        <div class="action-grid">
          <div 
            class="action-card" 
            v-for="action in actionsList" 
            :key="action.id"
            :class="{ 'disabled': isBusy }"
            @click="handleActionClick(action.id)"
          >
            <div class="action-icon">{{ action.icon }}</div>
            <div class="action-title">{{ action.name }}</div>
            <div class="action-desc">{{ action.description }}</div>
            <div v-if="Object.keys(action.cost).length === 0" class="action-time">
              耗时: {{ formatDuration(action.duration) }}
            </div>
            <div v-else class="action-cost">
              需要: {{ formatCost(action.cost) }}
            </div>
          </div>
        </div>
      </div>
      
      <div class="map-panel">
        <h3>🗺️ 海岛地图</h3>
        <div class="map-container">
          <div class="map-grid">
            <div v-for="(cell, index) in mapGrid" :key="index" 
                 :class="'map-cell ' + cell.type + (cell.explored ? ' explored' : '')"
                 @click="exploreCell(index)">
              {{ cell.icon }}
            </div>
          </div>
          <div class="map-legend">
            <div class="legend-item">
              <span class="legend-icon">🌳</span>
              <span>森林</span>
            </div>
            <div class="legend-item">
              <span class="legend-icon">🏔️</span>
              <span>山地</span>
            </div>
            <div class="legend-item">
              <span class="legend-icon">🌊</span>
              <span>海洋</span>
            </div>
            <div class="legend-item">
              <span class="legend-icon">🏠</span>
              <span>营地</span>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <div class="message-log">
      <h3>📜 生存日志</h3>
      <div class="log-list">
        <div v-for="(msg, index) in messageLog" :key="index" class="log-item">
          <span class="log-time">{{ msg.time }}</span>
          <span class="log-content">{{ msg.content }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, onUnmounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { useSurvivalStore } from '../../store';
import { storeToRefs } from 'pinia';

const survivalStore = useSurvivalStore();

const { resources, messageLog, mapGrid, isBusy, isGameOver } = storeToRefs(survivalStore);

const actionsList = computed(() => survivalStore.actionsList);
const resourceTypes = computed(() => survivalStore.resourceTypes);

const getResourceInfo = (type) => survivalStore.getResourceInfo(type);

const formatDuration = (ms) => {
  const seconds = Math.floor(ms / 1000);
  if (seconds < 60) {
    return `${seconds}秒`;
  }
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  if (remainingSeconds === 0) {
    return `${minutes}分钟`;
  }
  return `${minutes}分${remainingSeconds}秒`;
};

const formatCost = (cost) => {
  const costItems = [];
  for (const [type, amount] of Object.entries(cost)) {
    const config = getResourceInfo(type);
    costItems.push(`${amount}${config?.name || type}`);
  }
  return costItems.join(', ');
};

const handleActionClick = (actionId) => {
  if (isBusy.value) {
    ElMessage.info('正在执行其他行动，请稍候');
    return;
  }
  
  const check = survivalStore.canStartAction(actionId);
  if (!check.can) {
    ElMessage.error(check.reason);
    return;
  }
  
  survivalStore.startAction(actionId);
  ElMessage.success('行动开始！');
};

const exploreCell = (index) => {
  const cell = mapGrid.value[index];
  if (cell.explored) {
    ElMessage.info('这个区域已经探索过了');
    return;
  }
  
  if (isBusy.value) {
    ElMessage.info('正在执行其他行动，请稍候');
    return;
  }
  
  ElMessageBox.confirm(
    `确定要探索这个区域吗？可能会遇到危险或发现资源。`,
    '探索未知区域',
    {
      confirmButtonText: '开始探索',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    survivalStore.addMessage(`开始探索${cell.icon}区域...`);
    
    setTimeout(() => {
      const result = survivalStore.exploreCell(index);
      if (result.success && result.event) {
        if (result.event.messageType === 'success') {
          ElMessage.success(result.event.message);
        } else if (result.event.messageType === 'warning') {
          ElMessage.warning(result.event.message);
        } else {
          ElMessage.info(result.event.message);
        }
      }
      
      if (isGameOver.value) {
        showGameOver();
      }
    }, 5000);
  }).catch(() => {
    survivalStore.addMessage('取消了探索');
  });
};

const showGameOver = () => {
  ElMessageBox.alert(
    '你的食物或水耗尽了，游戏结束！',
    '游戏结束',
    {
      confirmButtonText: '重新开始',
      type: 'error'
    }
  ).then(() => {
    survivalStore.resetGame();
  });
};

const checkGameOverInterval = () => {
  if (isGameOver.value) {
    showGameOver();
  }
};

let gameOverChecker = null;

onMounted(() => {
  survivalStore.initGame();
  gameOverChecker = setInterval(checkGameOverInterval, 1000);
});

onUnmounted(() => {
  if (gameOverChecker) {
    clearInterval(gameOverChecker);
  }
  survivalStore.destroyGame();
});
</script>

<style scoped>
.island-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
}

.island-header {
  text-align: center;
  color: white;
  margin-bottom: 30px;
}

.island-header h1 {
  font-size: 48px;
  margin: 0 0 10px 0;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
}

.island-header p {
  font-size: 18px;
  margin: 0;
  opacity: 0.9;
}

.island-main {
  max-width: 1200px;
  margin: 0 auto;
}

.stats-panel {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.stat-card {
  background: white;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  align-items: center;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.stat-icon {
  font-size: 48px;
  margin-right: 20px;
}

.stat-content {
  flex: 1;
}

.stat-number {
  font-size: 32px;
  font-weight: bold;
  color: #333;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 14px;
  color: #666;
}

.actions-panel {
  background: white;
  border-radius: 12px;
  padding: 30px;
  margin-bottom: 30px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.actions-panel h3 {
  margin: 0 0 20px 0;
  font-size: 24px;
  color: #333;
}

.action-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 20px;
}

.action-card {
  background: #f8f9fa;
  border-radius: 8px;
  padding: 20px;
  cursor: pointer;
  transition: all 0.3s ease;
  border: 2px solid transparent;
}

.action-card:hover:not(.disabled) {
  transform: translateY(-4px);
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.1);
  border-color: #667eea;
}

.action-card.disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.action-icon {
  font-size: 48px;
  margin-bottom: 12px;
}

.action-title {
  font-size: 18px;
  font-weight: bold;
  color: #333;
  margin-bottom: 8px;
}

.action-desc {
  font-size: 14px;
  color: #666;
  margin-bottom: 8px;
}

.action-time,
.action-cost {
  font-size: 12px;
  color: #999;
}

.map-panel {
  background: white;
  border-radius: 12px;
  padding: 30px;
  margin-bottom: 30px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.map-panel h3 {
  margin: 0 0 20px 0;
  font-size: 24px;
  color: #333;
}

.map-container {
  text-align: center;
}

.map-grid {
  display: grid;
  grid-template-columns: repeat(3, 100px);
  gap: 10px;
  justify-content: center;
  margin-bottom: 30px;
}

.map-cell {
  width: 100px;
  height: 100px;
  background: #f0f0f0;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 40px;
  cursor: pointer;
  transition: all 0.3s ease;
  border: 2px solid #ddd;
}

.map-cell:hover {
  transform: scale(1.05);
  border-color: #667eea;
}

.map-cell.explored {
  background: #e8f4fa;
  border-color: #409eff;
}

.map-legend {
  display: flex;
  justify-content: center;
  gap: 30px;
  flex-wrap: wrap;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
}

.legend-icon {
  font-size: 24px;
}

.message-log {
  background: white;
  border-radius: 12px;
  padding: 30px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.message-log h3 {
  margin: 0 0 20px 0;
  font-size: 24px;
  color: #333;
}

.log-list {
  max-height: 300px;
  overflow-y: auto;
  border: 1px solid #eee;
  border-radius: 8px;
  padding: 10px;
}

.log-item {
  display: flex;
  margin-bottom: 8px;
  padding: 8px;
  background: #f8f9fa;
  border-radius: 4px;
}

.log-time {
  font-weight: bold;
  color: #409eff;
  margin-right: 12px;
  min-width: 60px;
}

.log-content {
  flex: 1;
  color: #666;
}

@media (max-width: 768px) {
  .island-header h1 {
    font-size: 32px;
  }
  
  .stats-panel {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .action-grid {
    grid-template-columns: 1fr;
  }
}
</style>
