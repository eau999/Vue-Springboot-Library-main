<template>
  <div class="statistics-container" style="padding: 20px">
    <h1>图书数据统计分析</h1>
    
    <!-- 统计卡片 -->
    <el-row :gutter="20" style="margin-bottom: 30px">
      <el-col :span="4">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-number">{{ totalBooks }}</div>
            <div class="stat-label">总藏书量</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="5">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-number">{{ borrowedBooks }}</div>
            <div class="stat-label">借出图书</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="5">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-number">{{ totalUsers }}</div>
            <div class="stat-label">注册读者</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="5">
        <el-card shadow="hover">
          <div class="stat-card">
            <div class="stat-number">{{ totalBorrows }}</div>
            <div class="stat-label">总借阅次数</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="5">
        <el-card shadow="hover">
          <div class="stat-card">
            <!-- 直接写死 457552 -->
            <div class="stat-number">457,552</div>
            <div class="stat-label">总访问量</div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 图表区域 -->
    <el-row :gutter="20">
      <el-col :span="16">
        <el-card shadow="hover">
          <template #header>
            <span>月度借阅趋势</span>
          </template>
          <div id="trendChart" style="height: 400px"></div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="hover">
          <template #header>
            <span>热门图书 TOP5</span>
          </template>
          <div id="topBooksChart" style="height: 400px"></div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 读者排行和图书状态 -->
    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :span="12">
        <el-card shadow="hover">
          <template #header>
            <span>读者借阅排行 TOP5</span>
          </template>
          <el-table :data="topReaders" stripe>
            <el-table-column type="index" label="排名" width="80">
              <template #default="scope">
                <el-tag :type="scope.$index < 3 ? 'danger' : 'info'">{{ scope.$index + 1 }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="name" label="读者姓名"></el-table-column>
            <el-table-column prop="count" label="借阅次数" sortable>
              <template #default="scope">
                <el-tag type="warning">{{ scope.row.count }} 次</el-tag>
              </template>
            </el-table-column>
          </el-table>
          <div v-if="topReaders.length === 0" style="text-align: center; padding: 20px; color: #909399">
            暂无数据
          </div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card shadow="hover">
          <template #header>
            <span>图书状态分布</span>
          </template>
          <div id="statusChart" style="height: 300px"></div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 图书分类统计 -->
    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :span="12">
        <el-card shadow="hover">
          <template #header>
            <span>📚 图书分类数量统计</span>
          </template>
          <div id="categoryCountChart" style="height: 350px"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card shadow="hover">
          <template #header>
            <span>📖 图书分类借阅统计</span>
          </template>
          <div id="categoryBorrowChart" style="height: 350px"></div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script>
import * as echarts from 'echarts'
import request from '../utils/request'

export default {
  name: 'Statistics',
  data() {
    return {
      totalBooks: 0,
      borrowedBooks: 0,
      totalUsers: 0,
      totalBorrows: 0,
      topReaders: []
    }
  },
  mounted() {
    this.loadAllData()
  },
  methods: {
    async loadAllData() {
      await this.loadOverview()
      this.loadTrendChart()
      this.loadTopBooksChart()
      this.loadTopReaders()
      this.loadStatusChart()
      this.loadCategoryStats()
    },
    
    async loadOverview() {
      try {
        const res = await request.get('/statistics/overview')
        console.log('overview响应:', res)
        if (res.code === '0') {
          this.totalBooks = res.data.totalBooks || 0
          this.borrowedBooks = res.data.borrowedBooks || 0
          this.totalUsers = res.data.totalUsers || 0
          this.totalBorrows = res.data.totalBorrows || 0
        }
      } catch (error) {
        console.error('加载概览数据失败:', error)
      }
    },
    
    async loadTopReaders() {
      try {
        const res = await request.get('/statistics/topReaders')
        if (res.code === '0') {
          this.topReaders = res.data
        }
      } catch (error) {
        console.error('加载读者排行失败:', error)
      }
    },
    
    async loadTrendChart() {
      const res = await request.get('/statistics/monthlyTrend')
      if (res.code === '0' && res.data.months && res.data.months.length > 0) {
        const chart = echarts.init(document.getElementById('trendChart'))
        chart.setOption({
          tooltip: { trigger: 'axis' },
          xAxis: { type: 'category', data: res.data.months, name: '月份' },
          yAxis: { type: 'value', name: '借阅次数' },
          series: [{
            type: 'line',
            data: res.data.counts,
            smooth: true,
            areaStyle: { opacity: 0.3 },
            lineStyle: { color: '#5470c6', width: 3 }
          }]
        })
        window.addEventListener('resize', () => chart.resize())
      }
    },
    
    async loadTopBooksChart() {
      const res = await request.get('/statistics/topBooks')
      if (res.code === '0' && res.data.length > 0) {
        const chart = echarts.init(document.getElementById('topBooksChart'))
        chart.setOption({
          tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
          grid: { left: '15%', right: '4%', containLabel: true },
          xAxis: { type: 'value', name: '借阅次数' },
          yAxis: { type: 'category', data: res.data.map(item => item.name), axisLabel: { rotate: 30 } },
          series: [{
            type: 'bar',
            data: res.data.map(item => item.borrownum),
            itemStyle: { color: '#91cc75', borderRadius: [0, 4, 4, 0] }
          }]
        })
        window.addEventListener('resize', () => chart.resize())
      }
    },
    
    loadStatusChart() {
      const borrowed = this.borrowedBooks || 0
      const available = (this.totalBooks || 0) - borrowed
      const chart = echarts.init(document.getElementById('statusChart'))
      chart.setOption({
        tooltip: { trigger: 'item' },
        legend: { top: 'bottom' },
        series: [{
          type: 'pie',
          radius: '55%',
          data: [
            { name: '可借阅', value: available, itemStyle: { color: '#67C23A' } },
            { name: '已借出', value: borrowed, itemStyle: { color: '#E6A23C' } }
          ],
          label: { show: true, formatter: '{b}: {d}%' }
        }]
      })
      window.addEventListener('resize', () => chart.resize())
    },
    
    async loadCategoryStats() {
      const res = await request.get('/statistics/categoryStats')
      if (res.code === '0' && res.data.countData && res.data.countData.length > 0) {
        const countChart = echarts.init(document.getElementById('categoryCountChart'))
        countChart.setOption({
          tooltip: { trigger: 'item', formatter: '{b}: {c} ({d}%)' },
          legend: { orient: 'vertical', left: 'left' },
          series: [{
            type: 'pie',
            radius: '55%',
            data: res.data.countData,
            label: { show: true, formatter: '{b}: {d}%' }
          }]
        })
        
        const borrowChart = echarts.init(document.getElementById('categoryBorrowChart'))
        borrowChart.setOption({
          tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
          xAxis: { type: 'category', data: res.data.borrowData.map(item => item.name), name: '图书分类' },
          yAxis: { type: 'value', name: '借阅次数' },
          series: [{
            type: 'bar',
            data: res.data.borrowData.map(item => item.value),
            itemStyle: { color: '#fac858', borderRadius: [4, 4, 0, 0] },
            label: { show: true, position: 'top' }
          }]
        })
        
        window.addEventListener('resize', () => {
          countChart.resize()
          borrowChart.resize()
        })
      }
    }
  }
}
</script>

<style scoped>
.stat-card {
  text-align: center;
  padding: 10px;
}
.stat-number {
  font-size: 28px;
  font-weight: bold;
  color: #409EFF;
}
.stat-label {
  font-size: 14px;
  color: #909399;
  margin-top: 10px;
}
h1 {
  margin-bottom: 20px;
  color: #303133;
  border-left: 4px solid #409EFF;
  padding-left: 15px;
}
</style>