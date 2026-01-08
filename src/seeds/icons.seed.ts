import { DataSource } from 'typeorm';
import { Icon, IconVariant } from '../icons/entities/icon.entity';
import { config } from 'dotenv';

config();

const iconsData = [
  // Navigation
  { name: 'Home', variant: IconVariant.Linear, category: 'navigation', description: 'Ícone Home na variante Linear', active: true },
  { name: 'Home', variant: IconVariant.Outline, category: 'navigation', description: 'Ícone Home na variante Outline', active: true },
  { name: 'Home', variant: IconVariant.TwoTone, category: 'navigation', description: 'Ícone Home na variante TwoTone', active: true },
  { name: 'Home', variant: IconVariant.Bulk, category: 'navigation', description: 'Ícone Home na variante Bulk', active: true },
  { name: 'Home', variant: IconVariant.Broken, category: 'navigation', description: 'Ícone Home na variante Broken', active: true },
  { name: 'Home', variant: IconVariant.Bold, category: 'navigation', description: 'Ícone Home na variante Bold', active: true },

  { name: 'ArrowRight', variant: IconVariant.Linear, category: 'navigation', description: 'Ícone ArrowRight na variante Linear', active: true },
  { name: 'ArrowRight', variant: IconVariant.Outline, category: 'navigation', description: 'Ícone ArrowRight na variante Outline', active: true },
  { name: 'ArrowRight', variant: IconVariant.TwoTone, category: 'navigation', description: 'Ícone ArrowRight na variante TwoTone', active: true },
  { name: 'ArrowRight', variant: IconVariant.Bulk, category: 'navigation', description: 'Ícone ArrowRight na variante Bulk', active: true },
  { name: 'ArrowRight', variant: IconVariant.Broken, category: 'navigation', description: 'Ícone ArrowRight na variante Broken', active: true },
  { name: 'ArrowRight', variant: IconVariant.Bold, category: 'navigation', description: 'Ícone ArrowRight na variante Bold', active: true },

  { name: 'ArrowLeft', variant: IconVariant.Linear, category: 'navigation', description: 'Ícone ArrowLeft na variante Linear', active: true },
  { name: 'ArrowLeft', variant: IconVariant.Outline, category: 'navigation', description: 'Ícone ArrowLeft na variante Outline', active: true },
  { name: 'ArrowLeft', variant: IconVariant.TwoTone, category: 'navigation', description: 'Ícone ArrowLeft na variante TwoTone', active: true },
  { name: 'ArrowLeft', variant: IconVariant.Bulk, category: 'navigation', description: 'Ícone ArrowLeft na variante Bulk', active: true },
  { name: 'ArrowLeft', variant: IconVariant.Broken, category: 'navigation', description: 'Ícone ArrowLeft na variante Broken', active: true },
  { name: 'ArrowLeft', variant: IconVariant.Bold, category: 'navigation', description: 'Ícone ArrowLeft na variante Bold', active: true },

  { name: 'ArrowUp', variant: IconVariant.Linear, category: 'navigation', description: 'Ícone ArrowUp na variante Linear', active: true },
  { name: 'ArrowUp', variant: IconVariant.Outline, category: 'navigation', description: 'Ícone ArrowUp na variante Outline', active: true },
  { name: 'ArrowUp', variant: IconVariant.TwoTone, category: 'navigation', description: 'Ícone ArrowUp na variante TwoTone', active: true },
  { name: 'ArrowUp', variant: IconVariant.Bulk, category: 'navigation', description: 'Ícone ArrowUp na variante Bulk', active: true },
  { name: 'ArrowUp', variant: IconVariant.Broken, category: 'navigation', description: 'Ícone ArrowUp na variante Broken', active: true },
  { name: 'ArrowUp', variant: IconVariant.Bold, category: 'navigation', description: 'Ícone ArrowUp na variante Bold', active: true },

  { name: 'ArrowDown', variant: IconVariant.Linear, category: 'navigation', description: 'Ícone ArrowDown na variante Linear', active: true },
  { name: 'ArrowDown', variant: IconVariant.Outline, category: 'navigation', description: 'Ícone ArrowDown na variante Outline', active: true },
  { name: 'ArrowDown', variant: IconVariant.TwoTone, category: 'navigation', description: 'Ícone ArrowDown na variante TwoTone', active: true },
  { name: 'ArrowDown', variant: IconVariant.Bulk, category: 'navigation', description: 'Ícone ArrowDown na variante Bulk', active: true },
  { name: 'ArrowDown', variant: IconVariant.Broken, category: 'navigation', description: 'Ícone ArrowDown na variante Broken', active: true },
  { name: 'ArrowDown', variant: IconVariant.Bold, category: 'navigation', description: 'Ícone ArrowDown na variante Bold', active: true },

  // Business
  { name: 'Chart', variant: IconVariant.Linear, category: 'business', description: 'Ícone Chart na variante Linear', active: true },
  { name: 'Chart', variant: IconVariant.Outline, category: 'business', description: 'Ícone Chart na variante Outline', active: true },
  { name: 'Chart', variant: IconVariant.TwoTone, category: 'business', description: 'Ícone Chart na variante TwoTone', active: true },
  { name: 'Chart', variant: IconVariant.Bulk, category: 'business', description: 'Ícone Chart na variante Bulk', active: true },
  { name: 'Chart', variant: IconVariant.Broken, category: 'business', description: 'Ícone Chart na variante Broken', active: true },
  { name: 'Chart', variant: IconVariant.Bold, category: 'business', description: 'Ícone Chart na variante Bold', active: true },

  // User
  { name: 'User', variant: IconVariant.Linear, category: 'user', description: 'Ícone User na variante Linear', active: true },
  { name: 'User', variant: IconVariant.Outline, category: 'user', description: 'Ícone User na variante Outline', active: true },
  { name: 'User', variant: IconVariant.TwoTone, category: 'user', description: 'Ícone User na variante TwoTone', active: true },
  { name: 'User', variant: IconVariant.Bulk, category: 'user', description: 'Ícone User na variante Bulk', active: true },
  { name: 'User', variant: IconVariant.Broken, category: 'user', description: 'Ícone User na variante Broken', active: true },
  { name: 'User', variant: IconVariant.Bold, category: 'user', description: 'Ícone User na variante Bold', active: true },

  { name: 'Profile2User', variant: IconVariant.Linear, category: 'user', description: 'Ícone Profile2User na variante Linear', active: true },
  { name: 'Profile2User', variant: IconVariant.Outline, category: 'user', description: 'Ícone Profile2User na variante Outline', active: true },
  { name: 'Profile2User', variant: IconVariant.TwoTone, category: 'user', description: 'Ícone Profile2User na variante TwoTone', active: true },
  { name: 'Profile2User', variant: IconVariant.Bulk, category: 'user', description: 'Ícone Profile2User na variante Bulk', active: true },
  { name: 'Profile2User', variant: IconVariant.Broken, category: 'user', description: 'Ícone Profile2User na variante Broken', active: true },
  { name: 'Profile2User', variant: IconVariant.Bold, category: 'user', description: 'Ícone Profile2User na variante Bold', active: true },

  // Settings
  { name: 'Setting2', variant: IconVariant.Linear, category: 'settings', description: 'Ícone Setting2 na variante Linear', active: true },
  { name: 'Setting2', variant: IconVariant.Outline, category: 'settings', description: 'Ícone Setting2 na variante Outline', active: true },
  { name: 'Setting2', variant: IconVariant.TwoTone, category: 'settings', description: 'Ícone Setting2 na variante TwoTone', active: true },
  { name: 'Setting2', variant: IconVariant.Bulk, category: 'settings', description: 'Ícone Setting2 na variante Bulk', active: true },
  { name: 'Setting2', variant: IconVariant.Broken, category: 'settings', description: 'Ícone Setting2 na variante Broken', active: true },
  { name: 'Setting2', variant: IconVariant.Bold, category: 'settings', description: 'Ícone Setting2 na variante Bold', active: true },

  // Actions
  { name: 'Edit', variant: IconVariant.Linear, category: 'action', description: 'Ícone Edit na variante Linear', active: true },
  { name: 'Edit', variant: IconVariant.Outline, category: 'action', description: 'Ícone Edit na variante Outline', active: true },
  { name: 'Edit', variant: IconVariant.TwoTone, category: 'action', description: 'Ícone Edit na variante TwoTone', active: true },
  { name: 'Edit', variant: IconVariant.Bulk, category: 'action', description: 'Ícone Edit na variante Bulk', active: true },
  { name: 'Edit', variant: IconVariant.Broken, category: 'action', description: 'Ícone Edit na variante Broken', active: true },
  { name: 'Edit', variant: IconVariant.Bold, category: 'action', description: 'Ícone Edit na variante Bold', active: true },

  { name: 'Trash', variant: IconVariant.Linear, category: 'action', description: 'Ícone Trash na variante Linear', active: true },
  { name: 'Trash', variant: IconVariant.Outline, category: 'action', description: 'Ícone Trash na variante Outline', active: true },
  { name: 'Trash', variant: IconVariant.TwoTone, category: 'action', description: 'Ícone Trash na variante TwoTone', active: true },
  { name: 'Trash', variant: IconVariant.Bulk, category: 'action', description: 'Ícone Trash na variante Bulk', active: true },
  { name: 'Trash', variant: IconVariant.Broken, category: 'action', description: 'Ícone Trash na variante Broken', active: true },
  { name: 'Trash', variant: IconVariant.Bold, category: 'action', description: 'Ícone Trash na variante Bold', active: true },

  { name: 'Add', variant: IconVariant.Linear, category: 'action', description: 'Ícone Add na variante Linear', active: true },
  { name: 'Add', variant: IconVariant.Outline, category: 'action', description: 'Ícone Add na variante Outline', active: true },
  { name: 'Add', variant: IconVariant.TwoTone, category: 'action', description: 'Ícone Add na variante TwoTone', active: true },
  { name: 'Add', variant: IconVariant.Bulk, category: 'action', description: 'Ícone Add na variante Bulk', active: true },
  { name: 'Add', variant: IconVariant.Broken, category: 'action', description: 'Ícone Add na variante Broken', active: true },
  { name: 'Add', variant: IconVariant.Bold, category: 'action', description: 'Ícone Add na variante Bold', active: true },

  { name: 'Save2', variant: IconVariant.Linear, category: 'action', description: 'Ícone Save2 na variante Linear', active: true },
  { name: 'Save2', variant: IconVariant.Outline, category: 'action', description: 'Ícone Save2 na variante Outline', active: true },
  { name: 'Save2', variant: IconVariant.TwoTone, category: 'action', description: 'Ícone Save2 na variante TwoTone', active: true },
  { name: 'Save2', variant: IconVariant.Bulk, category: 'action', description: 'Ícone Save2 na variante Bulk', active: true },
  { name: 'Save2', variant: IconVariant.Broken, category: 'action', description: 'Ícone Save2 na variante Broken', active: true },
  { name: 'Save2', variant: IconVariant.Bold, category: 'action', description: 'Ícone Save2 na variante Bold', active: true },

  { name: 'SearchNormal', variant: IconVariant.Linear, category: 'action', description: 'Ícone SearchNormal na variante Linear', active: true },
  { name: 'SearchNormal', variant: IconVariant.Outline, category: 'action', description: 'Ícone SearchNormal na variante Outline', active: true },
  { name: 'SearchNormal', variant: IconVariant.TwoTone, category: 'action', description: 'Ícone SearchNormal na variante TwoTone', active: true },
  { name: 'SearchNormal', variant: IconVariant.Bulk, category: 'action', description: 'Ícone SearchNormal na variante Bulk', active: true },
  { name: 'SearchNormal', variant: IconVariant.Broken, category: 'action', description: 'Ícone SearchNormal na variante Broken', active: true },
  { name: 'SearchNormal', variant: IconVariant.Bold, category: 'action', description: 'Ícone SearchNormal na variante Bold', active: true },

  { name: 'Filter', variant: IconVariant.Linear, category: 'action', description: 'Ícone Filter na variante Linear', active: true },
  { name: 'Filter', variant: IconVariant.Outline, category: 'action', description: 'Ícone Filter na variante Outline', active: true },
  { name: 'Filter', variant: IconVariant.TwoTone, category: 'action', description: 'Ícone Filter na variante TwoTone', active: true },
  { name: 'Filter', variant: IconVariant.Bulk, category: 'action', description: 'Ícone Filter na variante Bulk', active: true },
  { name: 'Filter', variant: IconVariant.Broken, category: 'action', description: 'Ícone Filter na variante Broken', active: true },
  { name: 'Filter', variant: IconVariant.Bold, category: 'action', description: 'Ícone Filter na variante Bold', active: true },

  // Status
  { name: 'TickCircle', variant: IconVariant.Linear, category: 'status', description: 'Ícone TickCircle na variante Linear', active: true },
  { name: 'TickCircle', variant: IconVariant.Outline, category: 'status', description: 'Ícone TickCircle na variante Outline', active: true },
  { name: 'TickCircle', variant: IconVariant.TwoTone, category: 'status', description: 'Ícone TickCircle na variante TwoTone', active: true },
  { name: 'TickCircle', variant: IconVariant.Bulk, category: 'status', description: 'Ícone TickCircle na variante Bulk', active: true },
  { name: 'TickCircle', variant: IconVariant.Broken, category: 'status', description: 'Ícone TickCircle na variante Broken', active: true },
  { name: 'TickCircle', variant: IconVariant.Bold, category: 'status', description: 'Ícone TickCircle na variante Bold', active: true },

  { name: 'Warning2', variant: IconVariant.Linear, category: 'status', description: 'Ícone Warning2 na variante Linear', active: true },
  { name: 'Warning2', variant: IconVariant.Outline, category: 'status', description: 'Ícone Warning2 na variante Outline', active: true },
  { name: 'Warning2', variant: IconVariant.TwoTone, category: 'status', description: 'Ícone Warning2 na variante TwoTone', active: true },
  { name: 'Warning2', variant: IconVariant.Bulk, category: 'status', description: 'Ícone Warning2 na variante Bulk', active: true },
  { name: 'Warning2', variant: IconVariant.Broken, category: 'status', description: 'Ícone Warning2 na variante Broken', active: true },
  { name: 'Warning2', variant: IconVariant.Bold, category: 'status', description: 'Ícone Warning2 na variante Bold', active: true },

  { name: 'Danger', variant: IconVariant.Linear, category: 'status', description: 'Ícone Danger na variante Linear', active: true },
  { name: 'Danger', variant: IconVariant.Outline, category: 'status', description: 'Ícone Danger na variante Outline', active: true },
  { name: 'Danger', variant: IconVariant.TwoTone, category: 'status', description: 'Ícone Danger na variante TwoTone', active: true },
  { name: 'Danger', variant: IconVariant.Bulk, category: 'status', description: 'Ícone Danger na variante Bulk', active: true },
  { name: 'Danger', variant: IconVariant.Broken, category: 'status', description: 'Ícone Danger na variante Broken', active: true },
  { name: 'Danger', variant: IconVariant.Bold, category: 'status', description: 'Ícone Danger na variante Bold', active: true },

  { name: 'InfoCircle', variant: IconVariant.Linear, category: 'status', description: 'Ícone InfoCircle na variante Linear', active: true },
  { name: 'InfoCircle', variant: IconVariant.Outline, category: 'status', description: 'Ícone InfoCircle na variante Outline', active: true },
  { name: 'InfoCircle', variant: IconVariant.TwoTone, category: 'status', description: 'Ícone InfoCircle na variante TwoTone', active: true },
  { name: 'InfoCircle', variant: IconVariant.Bulk, category: 'status', description: 'Ícone InfoCircle na variante Bulk', active: true },
  { name: 'InfoCircle', variant: IconVariant.Broken, category: 'status', description: 'Ícone InfoCircle na variante Broken', active: true },
  { name: 'InfoCircle', variant: IconVariant.Bold, category: 'status', description: 'Ícone InfoCircle na variante Bold', active: true },

  // Files
  { name: 'Document', variant: IconVariant.Linear, category: 'file', description: 'Ícone Document na variante Linear', active: true },
  { name: 'Document', variant: IconVariant.Outline, category: 'file', description: 'Ícone Document na variante Outline', active: true },
  { name: 'Document', variant: IconVariant.TwoTone, category: 'file', description: 'Ícone Document na variante TwoTone', active: true },
  { name: 'Document', variant: IconVariant.Bulk, category: 'file', description: 'Ícone Document na variante Bulk', active: true },
  { name: 'Document', variant: IconVariant.Broken, category: 'file', description: 'Ícone Document na variante Broken', active: true },
  { name: 'Document', variant: IconVariant.Bold, category: 'file', description: 'Ícone Document na variante Bold', active: true },

  { name: 'Folder', variant: IconVariant.Linear, category: 'file', description: 'Ícone Folder na variante Linear', active: true },
  { name: 'Folder', variant: IconVariant.Outline, category: 'file', description: 'Ícone Folder na variante Outline', active: true },
  { name: 'Folder', variant: IconVariant.TwoTone, category: 'file', description: 'Ícone Folder na variante TwoTone', active: true },
  { name: 'Folder', variant: IconVariant.Bulk, category: 'file', description: 'Ícone Folder na variante Bulk', active: true },
  { name: 'Folder', variant: IconVariant.Broken, category: 'file', description: 'Ícone Folder na variante Broken', active: true },
  { name: 'Folder', variant: IconVariant.Bold, category: 'file', description: 'Ícone Folder na variante Bold', active: true },

  { name: 'Export', variant: IconVariant.Linear, category: 'file', description: 'Ícone Export na variante Linear', active: true },
  { name: 'Export', variant: IconVariant.Outline, category: 'file', description: 'Ícone Export na variante Outline', active: true },
  { name: 'Export', variant: IconVariant.TwoTone, category: 'file', description: 'Ícone Export na variante TwoTone', active: true },
  { name: 'Export', variant: IconVariant.Bulk, category: 'file', description: 'Ícone Export na variante Bulk', active: true },
  { name: 'Export', variant: IconVariant.Broken, category: 'file', description: 'Ícone Export na variante Broken', active: true },
  { name: 'Export', variant: IconVariant.Bold, category: 'file', description: 'Ícone Export na variante Bold', active: true },

  { name: 'Import', variant: IconVariant.Linear, category: 'file', description: 'Ícone Import na variante Linear', active: true },
  { name: 'Import', variant: IconVariant.Outline, category: 'file', description: 'Ícone Import na variante Outline', active: true },
  { name: 'Import', variant: IconVariant.TwoTone, category: 'file', description: 'Ícone Import na variante TwoTone', active: true },
  { name: 'Import', variant: IconVariant.Bulk, category: 'file', description: 'Ícone Import na variante Bulk', active: true },
  { name: 'Import', variant: IconVariant.Broken, category: 'file', description: 'Ícone Import na variante Broken', active: true },
  { name: 'Import', variant: IconVariant.Bold, category: 'file', description: 'Ícone Import na variante Bold', active: true },

  // Communication
  { name: 'Message', variant: IconVariant.Linear, category: 'communication', description: 'Ícone Message na variante Linear', active: true },
  { name: 'Message', variant: IconVariant.Outline, category: 'communication', description: 'Ícone Message na variante Outline', active: true },
  { name: 'Message', variant: IconVariant.TwoTone, category: 'communication', description: 'Ícone Message na variante TwoTone', active: true },
  { name: 'Message', variant: IconVariant.Bulk, category: 'communication', description: 'Ícone Message na variante Bulk', active: true },
  { name: 'Message', variant: IconVariant.Broken, category: 'communication', description: 'Ícone Message na variante Broken', active: true },
  { name: 'Message', variant: IconVariant.Bold, category: 'communication', description: 'Ícone Message na variante Bold', active: true },

  { name: 'Send2', variant: IconVariant.Linear, category: 'communication', description: 'Ícone Send2 na variante Linear', active: true },
  { name: 'Send2', variant: IconVariant.Outline, category: 'communication', description: 'Ícone Send2 na variante Outline', active: true },
  { name: 'Send2', variant: IconVariant.TwoTone, category: 'communication', description: 'Ícone Send2 na variante TwoTone', active: true },
  { name: 'Send2', variant: IconVariant.Bulk, category: 'communication', description: 'Ícone Send2 na variante Bulk', active: true },
  { name: 'Send2', variant: IconVariant.Broken, category: 'communication', description: 'Ícone Send2 na variante Broken', active: true },
  { name: 'Send2', variant: IconVariant.Bold, category: 'communication', description: 'Ícone Send2 na variante Bold', active: true },

  { name: 'Sms', variant: IconVariant.Linear, category: 'communication', description: 'Ícone Sms na variante Linear', active: true },
  { name: 'Sms', variant: IconVariant.Outline, category: 'communication', description: 'Ícone Sms na variante Outline', active: true },
  { name: 'Sms', variant: IconVariant.TwoTone, category: 'communication', description: 'Ícone Sms na variante TwoTone', active: true },
  { name: 'Sms', variant: IconVariant.Bulk, category: 'communication', description: 'Ícone Sms na variante Bulk', active: true },
  { name: 'Sms', variant: IconVariant.Broken, category: 'communication', description: 'Ícone Sms na variante Broken', active: true },
  { name: 'Sms', variant: IconVariant.Bold, category: 'communication', description: 'Ícone Sms na variante Bold', active: true },

  // Business
  { name: 'DollarCircle', variant: IconVariant.Linear, category: 'business', description: 'Ícone DollarCircle na variante Linear', active: true },
  { name: 'DollarCircle', variant: IconVariant.Outline, category: 'business', description: 'Ícone DollarCircle na variante Outline', active: true },
  { name: 'DollarCircle', variant: IconVariant.TwoTone, category: 'business', description: 'Ícone DollarCircle na variante TwoTone', active: true },
  { name: 'DollarCircle', variant: IconVariant.Bulk, category: 'business', description: 'Ícone DollarCircle na variante Bulk', active: true },
  { name: 'DollarCircle', variant: IconVariant.Broken, category: 'business', description: 'Ícone DollarCircle na variante Broken', active: true },
  { name: 'DollarCircle', variant: IconVariant.Bold, category: 'business', description: 'Ícone DollarCircle na variante Bold', active: true },

  { name: 'ShoppingCart', variant: IconVariant.Linear, category: 'business', description: 'Ícone ShoppingCart na variante Linear', active: true },
  { name: 'ShoppingCart', variant: IconVariant.Outline, category: 'business', description: 'Ícone ShoppingCart na variante Outline', active: true },
  { name: 'ShoppingCart', variant: IconVariant.TwoTone, category: 'business', description: 'Ícone ShoppingCart na variante TwoTone', active: true },
  { name: 'ShoppingCart', variant: IconVariant.Bulk, category: 'business', description: 'Ícone ShoppingCart na variante Bulk', active: true },
  { name: 'ShoppingCart', variant: IconVariant.Broken, category: 'business', description: 'Ícone ShoppingCart na variante Broken', active: true },
  { name: 'ShoppingCart', variant: IconVariant.Bold, category: 'business', description: 'Ícone ShoppingCart na variante Bold', active: true },

  { name: 'Building', variant: IconVariant.Linear, category: 'business', description: 'Ícone Building na variante Linear', active: true },
  { name: 'Building', variant: IconVariant.Outline, category: 'business', description: 'Ícone Building na variante Outline', active: true },
  { name: 'Building', variant: IconVariant.TwoTone, category: 'business', description: 'Ícone Building na variante TwoTone', active: true },
  { name: 'Building', variant: IconVariant.Bulk, category: 'business', description: 'Ícone Building na variante Bulk', active: true },
  { name: 'Building', variant: IconVariant.Broken, category: 'business', description: 'Ícone Building na variante Broken', active: true },
  { name: 'Building', variant: IconVariant.Bold, category: 'business', description: 'Ícone Building na variante Bold', active: true },

  { name: 'Target', variant: IconVariant.Linear, category: 'business', description: 'Ícone Target na variante Linear', active: true },
  { name: 'Target', variant: IconVariant.Outline, category: 'business', description: 'Ícone Target na variante Outline', active: true },
  { name: 'Target', variant: IconVariant.TwoTone, category: 'business', description: 'Ícone Target na variante TwoTone', active: true },
  { name: 'Target', variant: IconVariant.Bulk, category: 'business', description: 'Ícone Target na variante Bulk', active: true },
  { name: 'Target', variant: IconVariant.Broken, category: 'business', description: 'Ícone Target na variante Broken', active: true },
  { name: 'Target', variant: IconVariant.Bold, category: 'business', description: 'Ícone Target na variante Bold', active: true },

  { name: 'Package', variant: IconVariant.Linear, category: 'business', description: 'Ícone Package na variante Linear', active: true },
  { name: 'Package', variant: IconVariant.Outline, category: 'business', description: 'Ícone Package na variante Outline', active: true },
  { name: 'Package', variant: IconVariant.TwoTone, category: 'business', description: 'Ícone Package na variante TwoTone', active: true },
  { name: 'Package', variant: IconVariant.Bulk, category: 'business', description: 'Ícone Package na variante Bulk', active: true },
  { name: 'Package', variant: IconVariant.Broken, category: 'business', description: 'Ícone Package na variante Broken', active: true },
  { name: 'Package', variant: IconVariant.Bold, category: 'business', description: 'Ícone Package na variante Bold', active: true },

  // Interface
  { name: 'Menu', variant: IconVariant.Linear, category: 'interface', description: 'Ícone Menu na variante Linear', active: true },
  { name: 'Menu', variant: IconVariant.Outline, category: 'interface', description: 'Ícone Menu na variante Outline', active: true },
  { name: 'Menu', variant: IconVariant.TwoTone, category: 'interface', description: 'Ícone Menu na variante TwoTone', active: true },
  { name: 'Menu', variant: IconVariant.Bulk, category: 'interface', description: 'Ícone Menu na variante Bulk', active: true },
  { name: 'Menu', variant: IconVariant.Broken, category: 'interface', description: 'Ícone Menu na variante Broken', active: true },
  { name: 'Menu', variant: IconVariant.Bold, category: 'interface', description: 'Ícone Menu na variante Bold', active: true },

  { name: 'Layer', variant: IconVariant.Linear, category: 'interface', description: 'Ícone Layer na variante Linear', active: true },
  { name: 'Layer', variant: IconVariant.Outline, category: 'interface', description: 'Ícone Layer na variante Outline', active: true },
  { name: 'Layer', variant: IconVariant.TwoTone, category: 'interface', description: 'Ícone Layer na variante TwoTone', active: true },
  { name: 'Layer', variant: IconVariant.Bulk, category: 'interface', description: 'Ícone Layer na variante Bulk', active: true },
  { name: 'Layer', variant: IconVariant.Broken, category: 'interface', description: 'Ícone Layer na variante Broken', active: true },
  { name: 'Layer', variant: IconVariant.Bold, category: 'interface', description: 'Ícone Layer na variante Bold', active: true },

  { name: 'Box1', variant: IconVariant.Linear, category: 'interface', description: 'Ícone Box1 na variante Linear', active: true },
  { name: 'Box1', variant: IconVariant.Outline, category: 'interface', description: 'Ícone Box1 na variante Outline', active: true },
  { name: 'Box1', variant: IconVariant.TwoTone, category: 'interface', description: 'Ícone Box1 na variante TwoTone', active: true },
  { name: 'Box1', variant: IconVariant.Bulk, category: 'interface', description: 'Ícone Box1 na variante Bulk', active: true },
  { name: 'Box1', variant: IconVariant.Broken, category: 'interface', description: 'Ícone Box1 na variante Broken', active: true },
  { name: 'Box1', variant: IconVariant.Bold, category: 'interface', description: 'Ícone Box1 na variante Bold', active: true },

  { name: 'CloseCircle', variant: IconVariant.Linear, category: 'action', description: 'Ícone CloseCircle na variante Linear', active: true },
  { name: 'CloseCircle', variant: IconVariant.Outline, category: 'action', description: 'Ícone CloseCircle na variante Outline', active: true },
  { name: 'CloseCircle', variant: IconVariant.TwoTone, category: 'action', description: 'Ícone CloseCircle na variante TwoTone', active: true },
  { name: 'CloseCircle', variant: IconVariant.Bulk, category: 'action', description: 'Ícone CloseCircle na variante Bulk', active: true },
  { name: 'CloseCircle', variant: IconVariant.Broken, category: 'action', description: 'Ícone CloseCircle na variante Broken', active: true },
  { name: 'CloseCircle', variant: IconVariant.Bold, category: 'action', description: 'Ícone CloseCircle na variante Bold', active: true },

  { name: 'Minus', variant: IconVariant.Linear, category: 'action', description: 'Ícone Minus na variante Linear', active: true },
  { name: 'Minus', variant: IconVariant.Outline, category: 'action', description: 'Ícone Minus na variante Outline', active: true },
  { name: 'Minus', variant: IconVariant.TwoTone, category: 'action', description: 'Ícone Minus na variante TwoTone', active: true },
  { name: 'Minus', variant: IconVariant.Bulk, category: 'action', description: 'Ícone Minus na variante Bulk', active: true },
  { name: 'Minus', variant: IconVariant.Broken, category: 'action', description: 'Ícone Minus na variante Broken', active: true },
  { name: 'Minus', variant: IconVariant.Bold, category: 'action', description: 'Ícone Minus na variante Bold', active: true },

  { name: 'Book', variant: IconVariant.Linear, category: 'communication', description: 'Ícone Book na variante Linear', active: true },
  { name: 'Book', variant: IconVariant.Outline, category: 'communication', description: 'Ícone Book na variante Outline', active: true },
  { name: 'Book', variant: IconVariant.TwoTone, category: 'communication', description: 'Ícone Book na variante TwoTone', active: true },
  { name: 'Book', variant: IconVariant.Bulk, category: 'communication', description: 'Ícone Book na variante Bulk', active: true },
  { name: 'Book', variant: IconVariant.Broken, category: 'communication', description: 'Ícone Book na variante Broken', active: true },
  { name: 'Book', variant: IconVariant.Bold, category: 'communication', description: 'Ícone Book na variante Bold', active: true },
];

async function seedIcons() {
  const isProduction = process.env.NODE_ENV === 'production';

  // Validar variáveis de ambiente
  const requiredEnvVars = [
    'BACKEND_DATABASE_HOST',
    'BACKEND_DATABASE_PORT',
    'BACKEND_DATABASE_USERNAME',
    'BACKEND_DATABASE_PASSWORD',
    'BACKEND_DATABASE_DATABASE',
  ];

  const missingVars = requiredEnvVars.filter((varName) => !process.env[varName]);
  if (missingVars.length > 0) {
    console.error('❌ Variáveis de ambiente faltando:');
    missingVars.forEach((varName) => console.error(`   - ${varName}`));
    console.error('\n💡 Certifique-se de que o arquivo .env existe e está configurado corretamente.');
    process.exit(1);
  }

  const dataSource = new DataSource({
    type: 'postgres',
    host: process.env.BACKEND_DATABASE_HOST,
    port: parseInt(process.env.BACKEND_DATABASE_PORT || '5432'),
    username: process.env.BACKEND_DATABASE_USERNAME,
    password: process.env.BACKEND_DATABASE_PASSWORD,
    database: process.env.BACKEND_DATABASE_DATABASE,
    entities: isProduction ? ['dist/**/*.entity.js'] : ['src/**/*.entity.ts'],
    synchronize: false,
  });

  try {
    
    await dataSource.initialize();

    const iconRepository = dataSource.getRepository(Icon);

    // Verificar se já existem ícones
    const existingCount = await iconRepository.count();
    if (existingCount > 0) {
      return;
    }

    const icons = iconRepository.create(iconsData);
    await iconRepository.save(icons);

  } catch (error: any) {
    process.exit(1);
  } finally {
    if (dataSource.isInitialized) {
      await dataSource.destroy();
    }
  }
}

seedIcons();

