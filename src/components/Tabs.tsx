'use client';

interface TabItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  badge?: number | string;
  disabled?: boolean;
}

interface TabsProps {
  tabs: TabItem[];
  activeTab: string;
  onTabChange: (tabId: string) => void;
  variant?: 'default' | 'pills' | 'underline';
  size?: 'sm' | 'md' | 'lg';
}

export default function Tabs({ 
  tabs, 
  activeTab, 
  onTabChange, 
  variant = 'default',
  size = 'md'
}: TabsProps) {
  const sizeConfig = {
    sm: 'text-xs px-3 py-1.5',
    md: 'text-sm px-4 py-2',
    lg: 'text-base px-6 py-3'
  };

  const variantConfig = {
    default: {
      container: 'flex space-x-1 bg-gray-100 p-1 rounded-lg',
      button: (isActive: boolean) => `
        flex-1 flex items-center justify-center gap-2 rounded-md font-medium transition-all duration-200
        ${sizeConfig[size]}
        ${isActive 
          ? 'bg-white text-gray-900 shadow-sm' 
          : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
        }
      `
    },
    pills: {
      container: 'flex space-x-2',
      button: (isActive: boolean) => `
        flex items-center gap-2 rounded-full font-medium transition-all duration-200
        ${sizeConfig[size]}
        ${isActive 
          ? 'bg-blue-600 text-white shadow-md' 
          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
        }
      `
    },
    underline: {
      container: 'flex space-x-6 border-b border-gray-200',
      button: (isActive: boolean) => `
        relative flex items-center gap-2 font-medium transition-all duration-200 pb-3 -mb-px
        ${sizeConfig[size]}
        ${isActive 
          ? 'text-blue-600 border-b-2 border-blue-600' 
          : 'text-gray-600 hover:text-gray-900'
        }
      `
    }
  };

  const config = variantConfig[variant];

  return (
    <div className={config.container}>
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => !tab.disabled && onTabChange(tab.id)}
          disabled={tab.disabled}
          className={`
            ${config.button(activeTab === tab.id)}
            ${tab.disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
            ${activeTab === tab.id ? 'transform scale-105' : ''}
          `}
        >
          {tab.icon && (
            <span className="w-4 h-4 flex items-center justify-center">
              {tab.icon}
            </span>
          )}
          
          <span>{tab.label}</span>
          
          {tab.badge && (
            <span className={`
              inline-flex items-center justify-center px-2 py-0.5 rounded-full text-xs font-medium
              ${activeTab === tab.id 
                ? 'bg-white/20 text-white' 
                : 'bg-gray-200 text-gray-600'
              }
            `}>
              {tab.badge}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}