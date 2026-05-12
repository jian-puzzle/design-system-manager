import type { ComponentType } from 'react'
import { Accordion } from '@ds/Accordion/Accordion'
import { BulkActionBar } from '@ds/BulkActionBar/BulkActionBar'
import { Button } from '@ds/Button/Button'
import { Checkbox } from '@ds/Checkbox/Checkbox'
import { Field } from '@ds/Field/Field'
import { GuidedTour } from '@ds/GuidedTour/GuidedTour'
import { LoginCard } from '@ds/LoginCard/LoginCard'
import { Menu } from '@ds/Menu/Menu'
import { MetricCard } from '@ds/MetricCard/MetricCard'
import { Modal } from '@ds/Modal/Modal'
import { Radio } from '@ds/Radio/Radio'
import { SideNav } from '@ds/SideNav/SideNav'
import { Switch } from '@ds/Switch/Switch'
import { Table } from '@ds/Table/Table'
import { Tabs } from '@ds/Tabs/Tabs'
import { Tag } from '@ds/Tag/Tag'
import { Timeline } from '@ds/Timeline/Timeline'
import { TitleBar } from '@ds/TitleBar/TitleBar'
import { Toast } from '@ds/Toast/Toast'
import { Toolbar } from '@ds/Toolbar/Toolbar'
import { LoginPage } from '../../design-system/templates/LoginPage/LoginPage'
import { DashboardLayout } from '../../design-system/templates/DashboardLayout/DashboardLayout'
import type { ItemKind } from './types'

type AnyCmp = ComponentType<any>

const COMPONENTS: Record<string, AnyCmp> = {
  Accordion,
  BulkActionBar,
  Button,
  /** Same component as `Button`; separate entry for the experiment doc route. */
  ButtonExperiment: Button,
  /** Same component as `Accordion`; separate entry for the Figma-aligned experiment doc route. */
  AccordionExperiment: Accordion,
  Checkbox,
  Field,
  GuidedTour,
  LoginCard,
  Menu,
  MetricCard,
  Modal,
  Radio,
  SideNav,
  Switch,
  Table,
  Tabs,
  Tag,
  Timeline,
  TitleBar,
  Toast,
  Toolbar,
}

const TEMPLATES: Record<string, AnyCmp> = {
  LoginPage,
  DashboardLayout,
}

export function getNativePreviewComponent(kind: ItemKind, name: string): AnyCmp | null {
  if (kind === 'templates') return TEMPLATES[name] ?? null
  if (kind === 'components') return COMPONENTS[name] ?? null
  return null
}
