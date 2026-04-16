export const pageRouter = [
    {
      path: '/dashboard',
      name: 'dashboard',
      alwaysShow: true,
      hidden: false,
      meta: {icon: 'widgets', title: 'Dashboard'},
    },
    // {
    //   path: '/payment-records',
    //   name: 'paymentRecords',
    //   alwaysShow: true,
    //   hidden: false,
    //   component: () => import('../views/balance/index.vue'),
    //   meta: {
    //     icon: 'receipt_long',
    //     title: 'Payment Records'
    //   },
    // },
    {
      path: '/order',
      name: 'order',
      alwaysShow: true,
      hidden: false,
      redirect: '/order/to-be-submitted',
      meta: {
        icon: 'mso-shopping_bag_speed',
        title: 'Order'
      },
      children: [
        {
          path: '/order/to-be-submitted',
          name: 'toBeSubmittedOrder',
          alwaysShow: true,
          hidden: false,
          meta: {
            icon: 'pending_actions',
            title: 'To Be Submitted Order',
            code: '1',
            type: 'TO_BE_SUBMITTED'
          },
        },
        {
          path: '/order/submitted',
          name: 'orderSubmitted',
          alwaysShow: true,
          hidden: false,
          meta: {
            icon: 'task_alt',
            title: 'Order Submitted',
            code: '2',
            type: 'SUBMITTED'
          },
        },
        {
          path: '/order/completed',
          name: 'completedOrder',
          alwaysShow: true,
          hidden: false,
          meta: {
            icon: 'check_circle',
            title: 'Completed Order',
            code: '3',
            type: 'COMPLETED'
          },
        },
        {
          path: '/order/abnormal',
          name: 'abnormalOrder',
          alwaysShow: true,
          hidden: false,
          meta: {
            icon: 'error',
            title: 'Abnormal Order',
            code: '4',
            type: 'ABNORMAL'
          },
        },
        {
          path: '/order/return',
          name: 'returnOrder',
          alwaysShow: true,
          hidden: false,
          meta: {
            icon: 'assignment_return',
            title: 'Return Order',
            code: '5',
            type: 'RETURNORDER'
          },
        }
      ]
    },
    {
      path: '/marketplace',
      name: 'marketplace',
      alwaysShow: true,
      hidden: false,
      redirect: '/marketplace/find-product',
      meta: {
        icon: 'store',
        title: 'Marketplace'
      },
      children: [
        {
          path: '/marketplace/find-product',
          name: 'findProduct',
          alwaysShow: true,
          hidden: false,
          meta: {
            icon: 'location_searching',
            title: 'Find Product',
            code: '1'
          },
        },
        {
          path: '/marketplace/import-list',
          name: 'importList',
          alwaysShow: true,
          hidden: false,
          meta: {
            icon: 'list_alt',
            title: 'Import List',
            code: '2'
          },
        },
        {
          path: '/marketplace/imported',
          name: 'imported',
          alwaysShow: true,
          hidden: false,
          meta: {
            icon: 'check_box',
            title: 'Imported',
            code: '3'
          },
        }
      ]
    },
    // 产品详情页面
    {
      path: '/marketplace/detail',
      name: 'productDetail',
      alwaysShow: true,
      hidden: true,
      meta: {
        icon: '',
        title: 'ProductDetail'
      },
    },
    {
      path: '/marketplace/importlistdetail',
      name: 'importListDetail',
      alwaysShow: true,
      hidden: true,
      meta: {
        icon: '',
        title: 'ImportListDetail'
      },
    },
    {
      path: '/store',
      name: 'store',
      alwaysShow: true,
      hidden: false,
      meta: {
        icon: 'local_mall',
        title: 'Store'
      },
    },
    // {
    //   path: '/stock',
    //   name: 'stock',
    //   alwaysShow: true,
    //   hidden: false,
    //   meta: {
    //     icon: 'warehouse',
    //     title: 'Stock'
    //   },
    // },
    {
      path: '/user',
      name: 'userinfo',
      alwaysShow: true,
      hidden: false,
      redirect: '/balance',
      meta: {
        icon: 'manage_accounts',
        title: 'My DSCP'
      },
      children: [
        {
          path: '/balance',
          name: 'balance',
          alwaysShow: true,
          hidden: false,
          meta: {
            icon: 'account_balance_wallet',
            title: 'Wallet'
          },
        },
        {
          path: '/accountManagement',
          name: 'accountManagement',
          alwaysShow: true,
          hidden: false,
          meta: {
            icon: 'account_management',
            title: 'Account Management'
          },
        },
        {
          path: '/myMember',
          name: 'myMember',
          alwaysShow: true,
          hidden: false,
          meta: {
            icon: 'people',
            title: 'My Members'
          },
        },
          {
              path: '/payment-records',
              name: 'paymentRecords',
              alwaysShow: true,
              hidden: false,
              meta: {
                  icon: 'receipt_long',
                  title: 'Payment Records'
              },
          },
          {
              path: '/my-inventory',
              name: 'myInventory',
              alwaysShow: true,
              hidden: false,
              meta: {
                  icon: 'receipt_long',
                  title: 'My Inventory'
              },
          },
          {
              path: '/quotation',
              name: 'quotation',
              alwaysShow: true,
              hidden: false,
              meta: {
                  icon: 'local_mall',
                  title: 'Quotation'
              },
          },
        {
          path: '/personal',
          name: 'personal',
          alwaysShow: true,
          hidden: false,
          meta: {
            icon: 'person',
            title: 'Personal'
          },
        },
  
      ]
    },
  
  
  ]