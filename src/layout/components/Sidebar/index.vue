<template>
    <div :class="{'has-logo':showLogo}" :style="{ backgroundColor: settings.sideTheme === 'theme-dark' ? variables.menuBg : variables.menuLightBg }">
        <logo v-if="showLogo" :collapse="isCollapse" class="logobox-pre" />
        <el-scrollbar :class="settings.sideTheme" wrap-class="scrollbar-wrapper">
          <!--variables.menuBg-->
            <el-menu
                class="sidemenu-box sidbarmenu-newbox"
                :default-active="activeMenu"
                :collapse="isCollapse"
                :background-color="settings.sideTheme === 'theme-dark' ? '#ffffff' : variables.menuLightBg"
                :text-color="settings.sideTheme === 'theme-dark' ? variables.menuText : 'rgba(0,0,0,.65)'"
                :unique-opened="true"
                :active-text-color="settings.theme"
                :collapse-transition="false"
                mode="vertical"
                @select="handleSelectMenu"
            >
                <sidebar-item
                    v-for="(route, index) in sidebarRouters"
                    :key="route.path  + index"
                    :item="route"
                    :base-path="route.path"
                />
            </el-menu>
        </el-scrollbar>
    </div>
</template>

<script>
import { mapGetters, mapState } from "vuex";
import Logo from "./Logo";
import SidebarItem from "./SidebarItem";
import variables from "@/assets/styles/variables.scss";

export default {
    components: { SidebarItem, Logo },
    computed: {
        ...mapState(["settings"]),
        ...mapGetters(["sidebarRouters", "sidebar"]),
        activeMenu() {
            const route = this.$route;
            const { meta, path } = route;
            // if set path, the sidebar will highlight the path you set
            if (meta.activeMenu) {
                return meta.activeMenu;
            }
            return path;
        },
        showLogo() {
            return this.$store.state.settings.sidebarLogo;
        },
        variables() {
            return variables;
        },
        isCollapse() {
            return !this.sidebar.opened;
        }
    },
    mounted() {
      // 延迟执行，确保 ElementUI 完全渲染
      this.$nextTick(() => {
        setTimeout(() => {
          this.handleSelectMenu();
        }, 100); // 给 ElementUI 一点渲染时间
      });
    },
    watch: {
      $route() {
        this.$nextTick(() => {
          setTimeout(() => this.handleSelectMenu(), 50);
        });
      },
      isCollapse() {
        this.$nextTick(() => {
          setTimeout(() => this.handleSelectMenu(), 200);
        });
      }
    },
  methods: {
        /**
         * 在侧栏菜单 DOM 内，按自上而下视觉顺序收集「一行」菜单节点：
         * 叶子项 li.el-menu-item、以及每个子菜单的标题 .el-submenu__title。
         * 用 offsetParent 过滤折叠子菜单内不可见的项，避免相邻判断错位。
         */
        getSidebarMenuRows(menuRoot) {
          const nodes = menuRoot.querySelectorAll(
            'li.el-menu-item, .el-submenu > .el-submenu__title'
          );
          return Array.from(nodes).filter((el) => el.offsetParent !== null);
        },
        clearSidebarMenuShapeClasses(menuRoot) {
          menuRoot.querySelectorAll('.nest-menu').forEach((el) => {
            el.classList.remove('nest-menu-active', 'nest-menu-before', 'nest-menu-after');
          });
          menuRoot
            .querySelectorAll('.sidebar-radius-br, .sidebar-radius-tr')
            .forEach((el) => {
              el.classList.remove('sidebar-radius-br', 'sidebar-radius-tr');
            });
        },
        handleSelectMenu(key, path) {
          this.$nextTick(() => {
            const menuRoot =
              document.querySelector('.sidbarmenu-newbox.el-menu') ||
              document.querySelector('.el-menu.sidbarmenu-newbox');
            if (!menuRoot) return;

            this.clearSidebarMenuShapeClasses(menuRoot);

            const activeLi = menuRoot.querySelector('li.el-menu-item.is-active');
            if (!activeLi) return;

            const currentNest = activeLi.closest('div.nest-menu');
            if (currentNest) {
              currentNest.classList.add('nest-menu-active');
            }

            const rows = this.getSidebarMenuRows(menuRoot);
            const idx = rows.indexOf(activeLi);
            if (idx === -1) return;

            const prevRow = idx > 0 ? rows[idx - 1] : null;
            const nextRow = idx < rows.length - 1 ? rows[idx + 1] : null;

            if (prevRow) {
              prevRow.classList.add('sidebar-radius-br');
              const prevWrap = prevRow.closest('div.nest-menu');
              if (prevWrap) prevWrap.classList.add('nest-menu-before');
            }
            if (nextRow) {
              nextRow.classList.add('sidebar-radius-tr');
              const nextWrap = nextRow.closest('div.nest-menu');
              if (nextWrap) nextWrap.classList.add('nest-menu-after');
            }
          });
        }

    }
};
</script>
