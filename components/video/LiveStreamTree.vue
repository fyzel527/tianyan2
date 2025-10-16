<template>
  <Card>
    <CardHeader>
      <h3 class="text-lg font-semibold">视频监控直播</h3>
    </CardHeader>
    <CardContent>
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <!-- 左侧树形列表 -->
        <div class="lg:col-span-1 border rounded-lg p-4 max-h-[600px] overflow-y-auto">
          <div v-for="org in videoTree" :key="org.id" class="mb-2">
            <div
              @click="toggleOrg(org.id)"
              class="flex items-center gap-2 p-2 hover:bg-gray-100 rounded cursor-pointer"
            >
              <span class="text-sm">{{ org.expanded ? '▼' : '▶' }}</span>
              <span class="font-medium">{{ org.name }}</span>
              <span class="text-xs text-gray-500">({{ org.cameras.length }})</span>
            </div>

            <div v-if="org.expanded" class="ml-6 mt-1 space-y-1">
              <div
                v-for="camera in org.cameras"
                :key="camera.id"
                @click="selectCamera(camera)"
                :class="[
                  'flex items-center gap-2 p-2 rounded cursor-pointer transition-colors',
                  selectedCamera?.id === camera.id ? 'bg-blue-100 text-blue-700' : 'hover:bg-gray-50'
                ]"
              >
                <span class="text-sm">📹</span>
                <div class="flex-1">
                  <div class="text-sm">{{ camera.name }}</div>
                  <div class="text-xs text-gray-500">{{ camera.location }}</div>
                </div>
                <span
                  :class="[
                    'w-2 h-2 rounded-full',
                    camera.status === 'online' ? 'bg-green-500' : 'bg-gray-400'
                  ]"
                ></span>
              </div>
            </div>
          </div>
        </div>

        <!-- 右侧视频播放器 -->
        <div class="lg:col-span-2">
          <div v-if="!selectedCamera" class="h-[600px] border rounded-lg flex items-center justify-center bg-gray-50">
            <div class="text-center text-gray-500">
              <div class="text-4xl mb-2">📹</div>
              <p>请选择一个摄像头查看视频</p>
            </div>
          </div>
          <div v-else class="space-y-3">
            <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div>
                <h4 class="font-medium">{{ selectedCamera.name }}</h4>
                <p class="text-sm text-gray-600">{{ selectedCamera.location }}</p>
              </div>
              <div class="flex items-center gap-2">
                <span :class="[
                  'px-2 py-1 rounded text-xs',
                  selectedCamera.status === 'online' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                ]">
                  {{ selectedCamera.status === 'online' ? '在线' : '离线' }}
                </span>
              </div>
            </div>

            <!-- 视频播放器 -->
            <div class="relative bg-black rounded-lg overflow-hidden" style="aspect-ratio: 16/9;">
              <video
                v-if="selectedCamera.status === 'online'"
                ref="videoRef"
                class="w-full h-full"
                controls
                autoplay
                muted
              >
                <source :src="selectedCamera.streamUrl" type="application/x-mpegURL" />
                您的浏览器不支持视频播放
              </video>
              <div v-else class="absolute inset-0 flex items-center justify-center text-white">
                <div class="text-center">
                  <div class="text-4xl mb-2">⚠️</div>
                  <p>摄像头离线</p>
                </div>
              </div>
            </div>

            <!-- 视频控制信息 -->
            <div class="grid grid-cols-3 gap-3 text-sm">
              <div class="p-2 bg-gray-50 rounded">
                <div class="text-gray-600">分辨率</div>
                <div class="font-medium">{{ selectedCamera.resolution }}</div>
              </div>
              <div class="p-2 bg-gray-50 rounded">
                <div class="text-gray-600">帧率</div>
                <div class="font-medium">{{ selectedCamera.fps }} fps</div>
              </div>
              <div class="p-2 bg-gray-50 rounded">
                <div class="text-gray-600">码率</div>
                <div class="font-medium">{{ selectedCamera.bitrate }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </CardContent>
  </Card>
</template>

<script setup lang="ts">
import { ref, watch, onUnmounted } from 'vue'
import Hls from 'hls.js'

interface Camera {
  id: string
  name: string
  location: string
  status: 'online' | 'offline'
  streamUrl: string
  resolution: string
  fps: number
  bitrate: string
}

interface Organization {
  id: string
  name: string
  cameras: Camera[]
  expanded: boolean
}

const props = defineProps<{
  onStreamSelect?: (camera: Camera) => void
}>()

const videoRef = ref<HTMLVideoElement>()
const selectedCamera = ref<Camera | null>(null)
let hls: Hls | null = null

const videoTree = ref<Organization[]>([
  {
    id: '1',
    name: '风电场一区',
    expanded: true,
    cameras: [
      { id: 'c1', name: '1号风机监控', location: '风电场一区-A01', status: 'online', streamUrl: '/api/stream/demo.m3u8', resolution: '1920x1080', fps: 25, bitrate: '2Mbps' },
      { id: 'c2', name: '2号风机监控', location: '风电场一区-A02', status: 'online', streamUrl: '/api/stream/demo.m3u8', resolution: '1920x1080', fps: 25, bitrate: '2Mbps' },
      { id: 'c3', name: '升压站监控', location: '风电场一区-变电站', status: 'online', streamUrl: '/api/stream/demo.m3u8', resolution: '1920x1080', fps: 25, bitrate: '2Mbps' }
    ]
  },
  {
    id: '2',
    name: '风电场二区',
    expanded: false,
    cameras: [
      { id: 'c4', name: '3号风机监控', location: '风电场二区-B01', status: 'online', streamUrl: '/api/stream/demo.m3u8', resolution: '1920x1080', fps: 25, bitrate: '2Mbps' },
      { id: 'c5', name: '4号风机监控', location: '风电场二区-B02', status: 'offline', streamUrl: '', resolution: '1920x1080', fps: 25, bitrate: '2Mbps' },
      { id: 'c6', name: '道路监控', location: '风电场二区-主干道', status: 'online', streamUrl: '/api/stream/demo.m3u8', resolution: '1920x1080', fps: 25, bitrate: '2Mbps' }
    ]
  },
  {
    id: '3',
    name: '施工区域',
    expanded: false,
    cameras: [
      { id: 'c7', name: '施工区全景', location: '施工区-中央', status: 'online', streamUrl: '/api/stream/demo.m3u8', resolution: '2560x1440', fps: 30, bitrate: '4Mbps' },
      { id: 'c8', name: '材料堆放区', location: '施工区-东侧', status: 'online', streamUrl: '/api/stream/demo.m3u8', resolution: '1920x1080', fps: 25, bitrate: '2Mbps' }
    ]
  }
])

const toggleOrg = (orgId: string) => {
  const org = videoTree.value.find(o => o.id === orgId)
  if (org) {
    org.expanded = !org.expanded
  }
}

const selectCamera = (camera: Camera) => {
  selectedCamera.value = camera
  props.onStreamSelect?.(camera)
}

// 初始化HLS播放器
watch(selectedCamera, (camera) => {
  if (hls) {
    hls.destroy()
    hls = null
  }

  if (!camera || camera.status !== 'online' || !videoRef.value) return

  // 注意: 这里使用模拟URL,实际需要真实的HLS流地址
  if (Hls.isSupported()) {
    hls = new Hls()
    // 使用测试流或本地流
    hls.loadSource(camera.streamUrl)
    hls.attachMedia(videoRef.value)
  } else if (videoRef.value.canPlayType('application/vnd.apple.mpegurl')) {
    videoRef.value.src = camera.streamUrl
  }
})

onUnmounted(() => {
  if (hls) {
    hls.destroy()
  }
})
</script>
