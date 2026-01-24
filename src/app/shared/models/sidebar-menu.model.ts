export interface SidebarItem {
  label: string;
  icon: string;
  route?: string;
  roles: string[];
  action?: string;
  children?: SidebarItem[];
}
