import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'
import Layout from '@/layout/index.vue'

// 路由配置
const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/login/index.vue'),
    meta: {
      title: '登录',
      hiddenMenu: true,
    },
  },
  {
    path: '/',
    component: Layout,
    redirect: '/dashboard',
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/views/dashboard/index.vue'),
        meta: {
          title: '控制台',
          icon: 'Odometer',
        },
      },
      {
        path: 'article',
        name: 'Article',
        component: () => import('@/views/article/index.vue'),
        meta: {
          title: '文章管理',
          icon: 'Document',
        },
      },
      {
        path: 'article/add',
        name: 'ArticleAdd',
        component: () => import('@/views/article/add.vue'),
        meta: {
          title: '添加文章',
          hiddenMenu: true,
        },
      },
      {
        path: 'article/edit/:id',
        name: 'ArticleEdit',
        component: () => import('@/views/article/edit.vue'),
        meta: {
          title: '编辑文章',
          hiddenMenu: true,
        },
      },
      {
        path: 'category',
        name: 'Category',
        component: () => import('@/views/category/index.vue'),
        meta: {
          title: '分类管理',
          icon: 'Collection',
        },
      },
      {
        path: 'tag',
        name: 'Tag',
        component: () => import('@/views/tag/index.vue'),
        meta: {
          title: '标签管理',
          icon: 'PriceTag',
        },
      },
      // {
      //   path: 'comment',
      //   name: 'Comment',
      //   component: () => import('@/views/comment/index.vue'),
      //   meta: {
      //     title: '评论管理',
      //     icon: 'ChatDotRound',
      //   },
      // },
      // {
      //   path: 'image',
      //   name: 'Image',
      //   component: () => import('@/views/image/index.vue'),
      //   meta: {
      //     title: '图床管理',
      //     icon: 'Picture',
      //   },
      // },
      {
        path: 'image/detail/:id',
        name: 'ImageDetail',
        component: () => import('@/views/image/detail.vue'),
        meta: {
          title: '图片详情',
          hiddenMenu: true,
        },
      },
      {
        path: 'about',
        name: 'About',
        component: () => import('@/views/about/index.vue'),
        meta: {
          title: '关于页面',
          icon: 'InfoFilled',
        },
      },
      {
        path: 'website',
        name: 'Website',
        component: () => import('@/views/website/index.vue'),
        meta: {
          title: '网站设置',
          icon: 'Setting',
        },
      },
      {
        path: 'friendlink',
        name: 'Friendlink',
        component: () => import('@/views/friendlink/index.vue'),
        meta: {
          title: '友链管理',
          icon: 'Link',
        },
      },
    ],
  },
  {
    path: '/404',
    component: () => import('@/views/error/404.vue'),
    meta: {
      title: '404',
      hiddenMenu: true,
    },
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/404',
    meta: {
      hiddenMenu: true,
    },
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

// 全局前置守卫
router.beforeEach((to, from, next) => {
  // 设置页面标题
  document.title = to.meta.title
    ? `${to.meta.title} - MMX博客管理系统`
    : 'MMX博客管理系统'

  // 检查是否需要登录权限
  const isLogin = localStorage.getItem('token')

  if (to.path === '/login') {
    // 已登录，跳转到首页
    if (isLogin) {
      next('/')
    } else {
      next()
    }
  } else {
    // 未登录，跳转到登录页
    if (!isLogin) {
      next('/login')
    } else {
      next()
    }
  }
})

export default router
