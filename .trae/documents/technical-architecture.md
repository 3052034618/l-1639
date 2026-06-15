## 1. 架构设计

```mermaid
graph TB
    subgraph "前端层"
        A["React SPA<br/>客户/设计师/生产/质检/财务工作台"]
    end
    subgraph "后端层"
        B["Express API Server"]
        C["WebSocket 服务<br/>实时消息推送"]
    end
    subgraph "数据层"
        D["SQLite 数据库"]
        E["文件存储<br/>户型图/设计方案/质检照片"]
    end
    subgraph "定时任务"
        F["进度更新调度器<br/>每2小时更新"]
        G["月度报表生成器<br/>每月1号执行"]
    end
    A --> B
    A --> C
    B --> D
    B --> E
    F --> D
    F --> C
    G --> D
    G --> C
```

## 2. 技术说明

- **前端**: React@18 + TypeScript + Tailwind CSS@3 + Vite
- **初始化工具**: vite-init
- **后端**: Express@4 + TypeScript (ESM)
- **数据库**: SQLite (better-sqlite3)，mock初始数据
- **状态管理**: Zustand
- **路由**: react-router-dom
- **图表**: Recharts
- **图标**: lucide-react
- **实时通信**: WebSocket (ws)
- **文件上传**: multer
- **定时任务**: node-cron

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| /login | 登录注册页 |
| /customer | 客户工作台 |
| /customer/order/:id | 客户订单详情 |
| /designer | 设计师工作台 |
| /designer/order/:id | 设计师订单详情 |
| /production | 生产主管工作台 |
| /production/order/:id | 生产订单详情 |
| /quality | 质检员工作台 |
| /quality/inspect/:id | 质检详情 |
| /finance | 财务工作台 |
| /finance/report/:id | 报表详情 |

## 4. API 定义

### 4.1 认证相关

```typescript
POST /api/auth/login
Request: { phone: string; password: string; role: Role }
Response: { token: string; user: User }

POST /api/auth/register
Request: { phone: string; email: string; password: string; name: string; role: Role }
Response: { token: string; user: User }
```

### 4.2 客户需求

```typescript
POST /api/requirements
Request: { floorPlan: File; stylePreference: string[]; budget: { min: number; max: number }; description: string }
Response: { requirement: Requirement; recommendedDesigners: DesignerMatch[] }

GET /api/requirements/:id/recommendations
Response: DesignerMatch[]
// DesignerMatch: { designer: User; matchScore: number; rating: number; isAvailable: boolean }

POST /api/requirements/:id/lock-designer
Request: { designerId: string }
Response: { order: Order }
```

### 4.3 设计方案

```typescript
POST /api/orders/:id/design
Request: { designFile: File; materials: MaterialItem[]; quote: number }
Response: { order: Order }

GET /api/orders/:id/bom
Response: { materials: MaterialItem[]; totalQuote: number }

POST /api/orders/:id/confirm
Request: { paymentMethod: string }
Response: { order: Order; payment: Payment }
```

### 4.4 生产管理

```typescript
POST /api/orders/:id/production
Request: { productionLine: string; scheduledDate: string }
Response: { order: Order }

PUT /api/orders/:id/progress
Request: { progress: number; status: ProductionStatus; remark?: string }
Response: { order: Order }

GET /api/production/status
Response: { lines: ProductionLine[]; orders: Order[] }
```

### 4.5 质检管理

```typescript
POST /api/orders/:id/inspection
Request: { photos: File[]; measurements: DimensionCheck[] }
Response: { inspection: Inspection; deviations: Deviation[] }

PUT /api/inspections/:id/result
Request: { result: 'pass' | 'rework'; reason?: string }
Response: { inspection: Inspection }
```

### 4.6 投诉管理

```typescript
POST /api/complaints
Request: { orderId: string; photos: File[]; description: string }
Response: { complaint: Complaint; compensation?: Compensation }

PUT /api/complaints/:id/approve
Request: { approved: boolean; amount?: number }
Response: { complaint: Complaint }
```

### 4.7 财务报表

```typescript
GET /api/finance/overview
Response: { revenue: number; orderCount: number; pendingPayments: number; complaints: number }

GET /api/finance/designer-performance
Response: DesignerPerformance[]

GET /api/finance/monthly-report
Response: MonthlyReport
```

### 4.8 消息通知

```typescript
GET /api/notifications
Response: Notification[]

PUT /api/notifications/:id/read
Response: { success: boolean }

WebSocket: /ws
Events: { type: NotificationType; payload: NotificationData }
```

## 5. 服务端架构图

```mermaid
graph LR
    "Controller 层" --> "Service 层"
    "Service 层" --> "Repository 层"
    "Repository 层" --> "SQLite 数据库"
    "Service 层" --> "WebSocket 推送"
    "Service 层" --> "定时任务调度"
```

## 6. 数据模型

### 6.1 数据模型定义

```mermaid
erDiagram
    "User" {
        string id PK
        string name
        string phone
        string email
        string password
        string role
        number rating
        boolean isAvailable
        string createdAt
    }
    "Requirement" {
        string id PK
        string customerId FK
        string floorPlanUrl
        string stylePreference
        number budgetMin
        number budgetMax
        string description
        string status
        string createdAt
    }
    "Order" {
        string id PK
        string customerId FK
        string designerId FK
        string requirementId FK
        string status
        number totalQuote
        string designFileUrl
        string productionLine
        string scheduledDate
        number progress
        string createdAt
    }
    "MaterialItem" {
        string id PK
        string orderId FK
        string name
        string specification
        number quantity
        string unit
        number unitPrice
        number totalPrice
    }
    "Inspection" {
        string id PK
        string orderId FK
        string inspectorId FK
        string result
        string photos
        string measurements
        string deviations
        string remark
        string createdAt
    }
    "Complaint" {
        string id PK
        string orderId FK
        string customerId FK
        string description
        string photos
        string responsibility
        number compensationAmount
        string status
        string createdAt
    }
    "Notification" {
        string id PK
        string userId FK
        string type
        string title
        string content
        boolean isRead
        string relatedOrderId
        string createdAt
    }
    "Payment" {
        string id PK
        string orderId FK
        number amount
        string method
        string status
        string createdAt
    }
    "ProductionLine" {
        string id PK
        string name
        string status
        number capacity
        number currentLoad
    }
    "DesignerPerformance" {
        string id PK
        string designerId FK
        string month
        number orderCount
        number totalValue
        number complaintRate
        number avgRating
    }
    "User" ||--o{ "Requirement" : "提交"
    "User" ||--o{ "Order" : "设计"
    "Requirement" ||--o| "Order" : "生成"
    "Order" ||--o{ "MaterialItem" : "包含"
    "Order" ||--o| "Inspection" : "质检"
    "Order" ||--o| "Complaint" : "投诉"
    "User" ||--o{ "Notification" : "接收"
    "Order" ||--o| "Payment" : "支付"
    "User" ||--o{ "DesignerPerformance" : "绩效"
```

### 6.2 数据定义语言

```sql
CREATE TABLE users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    phone TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT NOT NULL CHECK(role IN ('customer', 'designer', 'production', 'quality', 'finance')),
    rating REAL DEFAULT 0,
    is_available BOOLEAN DEFAULT 1,
    style_tags TEXT DEFAULT '',
    created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE requirements (
    id TEXT PRIMARY KEY,
    customer_id TEXT NOT NULL REFERENCES users(id),
    floor_plan_url TEXT,
    style_preference TEXT NOT NULL,
    budget_min REAL NOT NULL,
    budget_max REAL NOT NULL,
    description TEXT,
    status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'matched', 'locked', 'expired')),
    created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE orders (
    id TEXT PRIMARY KEY,
    customer_id TEXT NOT NULL REFERENCES users(id),
    designer_id TEXT NOT NULL REFERENCES users(id),
    requirement_id TEXT REFERENCES requirements(id),
    status TEXT DEFAULT 'created' CHECK(status IN ('created', 'designing', 'designed', 'confirmed', 'paid', 'producing', 'inspecting', 'rework', 'completed', 'complained')),
    total_quote REAL DEFAULT 0,
    design_file_url TEXT,
    production_line TEXT,
    scheduled_date TEXT,
    progress REAL DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE material_items (
    id TEXT PRIMARY KEY,
    order_id TEXT NOT NULL REFERENCES orders(id),
    name TEXT NOT NULL,
    specification TEXT,
    quantity REAL NOT NULL,
    unit TEXT NOT NULL,
    unit_price REAL NOT NULL,
    total_price REAL NOT NULL
);

CREATE TABLE inspections (
    id TEXT PRIMARY KEY,
    order_id TEXT NOT NULL REFERENCES orders(id),
    inspector_id TEXT NOT NULL REFERENCES users(id),
    result TEXT CHECK(result IN ('pass', 'rework', 'pending')),
    photos TEXT DEFAULT '[]',
    measurements TEXT DEFAULT '[]',
    deviations TEXT DEFAULT '[]',
    remark TEXT,
    created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE complaints (
    id TEXT PRIMARY KEY,
    order_id TEXT NOT NULL REFERENCES orders(id),
    customer_id TEXT NOT NULL REFERENCES users(id),
    description TEXT NOT NULL,
    photos TEXT DEFAULT '[]',
    responsibility TEXT,
    compensation_amount REAL DEFAULT 0,
    status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'processing', 'resolved', 'rejected')),
    created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE notifications (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id),
    type TEXT NOT NULL,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    is_read BOOLEAN DEFAULT 0,
    related_order_id TEXT REFERENCES orders(id),
    created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE payments (
    id TEXT PRIMARY KEY,
    order_id TEXT NOT NULL REFERENCES orders(id),
    amount REAL NOT NULL,
    method TEXT NOT NULL,
    status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'completed', 'refunded')),
    created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE production_lines (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    status TEXT DEFAULT 'idle' CHECK(status IN ('idle', 'running', 'maintenance')),
    capacity INTEGER NOT NULL,
    current_load INTEGER DEFAULT 0
);

CREATE TABLE designer_performances (
    id TEXT PRIMARY KEY,
    designer_id TEXT NOT NULL REFERENCES users(id),
    month TEXT NOT NULL,
    order_count INTEGER DEFAULT 0,
    total_value REAL DEFAULT 0,
    complaint_rate REAL DEFAULT 0,
    avg_rating REAL DEFAULT 0
);

CREATE INDEX idx_orders_customer ON orders(customer_id);
CREATE INDEX idx_orders_designer ON orders(designer_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_notifications_user ON notifications(user_id, is_read);
CREATE INDEX idx_notifications_created ON notifications(created_at);
CREATE INDEX idx_complaints_order ON complaints(order_id);
CREATE INDEX idx_requirements_customer ON requirements(customer_id);
