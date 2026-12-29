import { LayoutDashboard, BookOpen, Users, BarChart2, Settings, ClipboardList } from 'lucide-react'

export const sidebarData = {
  logo: "/logo.png",
  logoAlt: 'Two Fit to Quit',
  links: [
    { label: 'Dashboard', href: '/', icon: 'LayoutDashboard' },
    { label: 'Courses', href: '/courses', icon: 'BookOpen' },
    { label: 'Students', href: '/students', icon: 'Users' },
    { label: 'Leads', href: '/leads', icon: 'ClipboardList' },
    { label: 'Analytics', href: '/analytics', icon: 'BarChart2' },
    { label: 'Settings', href: '/settings', icon: 'Settings' },
  ],
  logout: 'Logout',
}

export const dashboardData = {
  stats: [
    { icon: 'Users', label: 'Total Students', key: 'totalStudents' },
    { icon: 'BookOpen', label: 'Total Courses', key: 'totalCourses' },
    { icon: 'IndianRupee', label: 'Total Revenue', key: 'totalRevenue' },
    { icon: 'TrendingUp', label: 'This Month', key: 'thisMonth' },
  ],
}
