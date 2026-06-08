## 1. 架构设计

```mermaid
graph TB
    subgraph "客户端层"
        A["React SPA<br/>PC端 + 移动端"]
    end
    subgraph "服务层 - Docker容器"
        B["Nginx<br/>反向代理 + 静态资源"]
        C["Express API Server<br/>RESTful API"]
    end
    subgraph "数据层 - Docker容器"
        D["PostgreSQL<br/>主数据库"]
        E["Redis<br/>会话缓存 + 排队"]
    end
    A -->|"HTTPS"| B
    B -->|"API请求"| C
    B -->|"静态资源"| A
    C -->|"SQL"| D
    C -->|"缓存/队列"| E
```

## 2. 技术说明

- **前端**: React@18 + TypeScript + TailwindCSS@3 + Vite + React Router@7 + Zustand@5 + Recharts + Lucide React
- **初始化工具**: Vite
- **后端**: Express@4 + TypeScript + TypeORM + JWT鉴权
- **数据库**: PostgreSQL@15
- **缓存**: Redis@7（会话管理、候补排队、限流）
- **容器化**: Docker + docker-compose
- **Web服务器**: Nginx（反向代理、前端静态资源托管）

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| `/login` | 登录页 |
| `/dashboard` | 仪表盘 |
| `/members` | 会员列表 |
| `/members/:id` | 会员详情（基本信息+体测+会员卡） |
| `/membership-cards` | 会员卡种管理 |
| `/check-in` | 签到入场 |
| `/trainers` | 教练排班 |
| `/pt-book` | 私教预约（会员端） |
| `/pt-schedule` | 私教排课（教练端） |
| `/group-classes` | 团课课表 |
| `/group-book` | 团课预约（会员端） |
| `/body-test/:memberId` | 体测看板 |
| `/notifications` | 预警通知列表 |
| `/finance` | 财务报表 |
| `/inventory` | 库存管理 |
| `/settings` | 系统设置 |

## 4. API定义

### 4.1 认证模块
```typescript
POST   /api/auth/login          // 登录
POST   /api/auth/register       // 会员注册
GET    /api/auth/profile        // 获取当前用户信息
PUT    /api/auth/profile        // 更新当前用户信息
```

### 4.2 会员模块
```typescript
GET    /api/members             // 会员列表（分页、筛选）
GET    /api/members/:id         // 会员详情
POST   /api/members             // 创建会员
PUT    /api/members/:id         // 更新会员
DELETE /api/members/:id         // 删除会员
```

### 4.3 体测数据模块
```typescript
GET    /api/body-tests/:memberId     // 会员体测记录列表
POST   /api/body-tests/:memberId     // 录入体测数据
GET    /api/body-tests/:memberId/trends // 体测趋势数据
```

### 4.4 会员卡模块
```typescript
GET    /api/membership-cards/types   // 卡种列表
POST   /api/membership-cards/types   // 创建卡种
PUT    /api/membership-cards/types/:id // 更新卡种
POST   /api/membership-cards/purchase // 购买会员卡
GET    /api/membership-cards/member/:id // 会员当前卡信息
POST   /api/membership-cards/renew/:id // 续费
```

### 4.5 签到模块
```typescript
POST   /api/check-in              // 签到入场
GET    /api/check-in/today        // 今日签到列表
GET    /api/check-in/member/:id   // 会员签到记录
```

### 4.6 教练排班模块
```typescript
GET    /api/trainers               // 教练列表
GET    /api/trainers/:id/schedule  // 教练排班
POST   /api/trainers/:id/schedule  // 设置排班
PUT    /api/trainers/:id/schedule/:slotId // 更新排班时段
GET    /api/trainers/:id/available-slots   // 可预约时段
```

### 4.7 私教预约模块
```typescript
POST   /api/pt-bookings            // 预约私教课
GET    /api/pt-bookings/member/:id // 会员预约记录
GET    /api/pt-bookings/trainer/:id // 教练排课列表
PUT    /api/pt-bookings/:id/complete // 完成课程（录入记录）
PUT    /api/pt-bookings/:id/cancel  // 取消预约
```

### 4.8 团课模块
```typescript
GET    /api/group-classes          // 团课课表
POST   /api/group-classes          // 发布团课
PUT    /api/group-classes/:id      // 更新团课
DELETE /api/group-classes/:id      // 取消团课
POST   /api/group-classes/:id/book // 预约团课
DELETE /api/group-classes/:id/book/:bookingId // 取消预约
GET    /api/group-classes/:id/waitlist // 候补列表
```

### 4.9 通知模块
```typescript
GET    /api/notifications          // 通知列表
POST   /api/notifications          // 发送通知
PUT    /api/notifications/:id/read // 标记已读
GET    /api/notifications/unread   // 未读数量
```

### 4.10 财务模块
```typescript
GET    /api/finance/summary        // 收入汇总
GET    /api/finance/trainer-rank   // 教练业绩排行
GET    /api/finance/export         // 导出Excel
```

### 4.11 库存模块
```typescript
GET    /api/inventory/products     // 商品列表
POST   /api/inventory/products     // 新增商品
PUT    /api/inventory/products/:id // 更新商品
POST   /api/inventory/stock-in     // 入库
POST   /api/inventory/stock-out    // 出库
GET    /api/inventory/records      // 进销存记录
```

### 4.12 系统设置模块
```typescript
GET    /api/settings/roles         // 角色列表
PUT    /api/settings/roles/:id     // 更新角色权限
GET    /api/settings/config        // 系统配置
PUT    /api/settings/config        // 更新系统配置
```

## 5. 服务端架构图

```mermaid
graph LR
    subgraph "Controller层"
        A1["AuthController"]
        A2["MemberController"]
        A3["PTBookingController"]
        A4["GroupClassController"]
        A5["FinanceController"]
        A6["InventoryController"]
    end
    subgraph "Service层"
        B1["AuthService"]
        B2["MemberService"]
        B3["BookingService"]
        B4["NotificationService"]
        B5["FinanceService"]
        B6["InventoryService"]
    end
    subgraph "Repository层"
        C1["UserRepo"]
        C2["MemberRepo"]
        C3["BookingRepo"]
        C4["CardRepo"]
        C5["ProductRepo"]
    end
    subgraph "数据库"
        D1["PostgreSQL"]
    end
    A1 --> B1 --> C1 --> D1
    A2 --> B2 --> C2 --> D1
    A3 --> B3 --> C3 --> D1
    A4 --> B3 --> C3 --> D1
    A5 --> B5 --> C4 --> D1
    A6 --> B6 --> C5 --> D1
    B2 --> B4
    B3 --> B4
```

## 6. 数据模型

### 6.1 数据模型定义

```mermaid
erDiagram
    "User" ||--o| "Member" : "has"
    "User" ||--o| "Trainer" : "has"
    "Member" ||--o{ "MembershipCard" : "owns"
    "Member" ||--o{ "BodyTest" : "has"
    "Member" ||--o{ "CheckIn" : "does"
    "Member" ||--o{ "PTBooking" : "books"
    "Member" ||--o{ "GroupBooking" : "books"
    "Member" ||--o{ "Notification" : "receives"
    "Trainer" ||--o{ "TrainerSchedule" : "has"
    "Trainer" ||--o{ "PTBooking" : "teaches"
    "Trainer" ||--o{ "GroupClass" : "teaches"
    "CardType" ||--o{ "MembershipCard" : "type_of"
    "GroupClass" ||--o{ "GroupBooking" : "has"
    "Product" ||--o{ "StockRecord" : "has"

    "User" {
        int id PK
        string phone UK
        string password
        string name
        enum role
        string avatar
        boolean active
        datetime created_at
    }
    "Member" {
        int id PK
        int user_id FK
        string gender
        date birthday
        string emergency_contact
        string emergency_phone
        string notes
    }
    "Trainer" {
        int id PK
        int user_id FK
        string specialties
        string certifications
        string bio
        float rating
    }
    "CardType" {
        int id PK
        string name
        enum type
        int price
        int duration_days
        int total_times
        string description
        boolean active
    }
    "MembershipCard" {
        int id PK
        int member_id FK
        int card_type_id FK
        date start_date
        date end_date
        int remaining_times
        decimal balance
        enum status
        datetime created_at
    }
    "BodyTest" {
        int id PK
        int member_id FK
        int trainer_id FK
        float height
        float weight
        float body_fat
        float muscle_mass
        float chest
        float waist
        float hip
        float arm
        string photo_url
        string notes
        datetime test_date
    }
    "CheckIn" {
        int id PK
        int member_id FK
        int membership_card_id FK
        enum check_in_type
        string training_type
        string notes
        datetime check_in_time
    }
    "TrainerSchedule" {
        int id PK
        int trainer_id FK
        date date
        time start_time
        time end_time
        boolean is_available
    }
    "PTBooking" {
        int id PK
        int member_id FK
        int trainer_id FK
        int schedule_id FK
        datetime start_time
        datetime end_time
        enum status
        string training_content
        int calories
        string evaluation
        datetime completed_at
        datetime created_at
    }
    "GroupClass" {
        int id PK
        int trainer_id FK
        string name
        int room_id FK
        datetime start_time
        datetime end_time
        int capacity
        int booked_count
        enum status
    }
    "GroupBooking" {
        int id PK
        int group_class_id FK
        int member_id FK
        enum status
        int waitlist_order
        datetime created_at
    }
    "Notification" {
        int id PK
        int user_id FK
        string title
        string content
        enum type
        boolean is_read
        datetime created_at
    }
    "Product" {
        int id PK
        string name
        string category
        string sku
        int stock
        int min_stock
        decimal price
        string unit
    }
    "StockRecord" {
        int id PK
        int product_id FK
        enum type
        int quantity
        decimal unit_price
        string notes
        datetime created_at
    }
    "Room" {
        int id PK
        string name
        int capacity
        string type
    }
```

### 6.2 数据定义语言

```sql
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    phone VARCHAR(20) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    name VARCHAR(100) NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('admin','manager','trainer','consultant','member')),
    avatar VARCHAR(500),
    active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE members (
    id SERIAL PRIMARY KEY,
    user_id INTEGER UNIQUE REFERENCES users(id),
    gender VARCHAR(10),
    birthday DATE,
    emergency_contact VARCHAR(100),
    emergency_phone VARCHAR(20),
    notes TEXT
);

CREATE TABLE trainers (
    id SERIAL PRIMARY KEY,
    user_id INTEGER UNIQUE REFERENCES users(id),
    specialties VARCHAR(255),
    certifications TEXT,
    bio TEXT,
    rating DECIMAL(3,2) DEFAULT 5.00
);

CREATE TABLE card_types (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    type VARCHAR(20) NOT NULL CHECK (type IN ('times','monthly','quarterly','yearly','stored_value')),
    price DECIMAL(10,2) NOT NULL,
    duration_days INTEGER,
    total_times INTEGER,
    description TEXT,
    active BOOLEAN DEFAULT TRUE
);

CREATE TABLE membership_cards (
    id SERIAL PRIMARY KEY,
    member_id INTEGER REFERENCES members(id),
    card_type_id INTEGER REFERENCES card_types(id),
    start_date DATE NOT NULL,
    end_date DATE,
    remaining_times INTEGER,
    balance DECIMAL(10,2),
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active','expired','frozen','cancelled')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE body_tests (
    id SERIAL PRIMARY KEY,
    member_id INTEGER REFERENCES members(id),
    trainer_id INTEGER REFERENCES trainers(id),
    height DECIMAL(5,1),
    weight DECIMAL(5,1),
    body_fat DECIMAL(5,1),
    muscle_mass DECIMAL(5,1),
    chest DECIMAL(5,1),
    waist DECIMAL(5,1),
    hip DECIMAL(5,1),
    arm DECIMAL(5,1),
    photo_url VARCHAR(500),
    notes TEXT,
    test_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE check_ins (
    id SERIAL PRIMARY KEY,
    member_id INTEGER REFERENCES members(id),
    membership_card_id INTEGER REFERENCES membership_cards(id),
    check_in_type VARCHAR(20) DEFAULT 'normal',
    training_type VARCHAR(50),
    notes TEXT,
    check_in_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE rooms (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    capacity INTEGER NOT NULL,
    type VARCHAR(50)
);

CREATE TABLE trainer_schedules (
    id SERIAL PRIMARY KEY,
    trainer_id INTEGER REFERENCES trainers(id),
    date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    is_available BOOLEAN DEFAULT TRUE
);

CREATE TABLE pt_bookings (
    id SERIAL PRIMARY KEY,
    member_id INTEGER REFERENCES members(id),
    trainer_id INTEGER REFERENCES trainers(id),
    schedule_id INTEGER REFERENCES trainer_schedules(id),
    start_time TIMESTAMP NOT NULL,
    end_time TIMESTAMP NOT NULL,
    status VARCHAR(20) DEFAULT 'booked' CHECK (status IN ('booked','completed','cancelled','no_show')),
    training_content TEXT,
    calories INTEGER,
    evaluation TEXT,
    completed_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE group_classes (
    id SERIAL PRIMARY KEY,
    trainer_id INTEGER REFERENCES trainers(id),
    room_id INTEGER REFERENCES rooms(id),
    name VARCHAR(100) NOT NULL,
    start_time TIMESTAMP NOT NULL,
    end_time TIMESTAMP NOT NULL,
    capacity INTEGER NOT NULL,
    booked_count INTEGER DEFAULT 0,
    status VARCHAR(20) DEFAULT 'scheduled' CHECK (status IN ('scheduled','ongoing','completed','cancelled'))
);

CREATE TABLE group_bookings (
    id SERIAL PRIMARY KEY,
    group_class_id INTEGER REFERENCES group_classes(id),
    member_id INTEGER REFERENCES members(id),
    status VARCHAR(20) DEFAULT 'booked' CHECK (status IN ('booked','cancelled','waitlisted','attended')),
    waitlist_order INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE notifications (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    title VARCHAR(200) NOT NULL,
    content TEXT,
    type VARCHAR(30) NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE products (
    id SERIAL PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    category VARCHAR(50),
    sku VARCHAR(50) UNIQUE,
    stock INTEGER DEFAULT 0,
    min_stock INTEGER DEFAULT 10,
    price DECIMAL(10,2),
    unit VARCHAR(20)
);

CREATE TABLE stock_records (
    id SERIAL PRIMARY KEY,
    product_id INTEGER REFERENCES products(id),
    type VARCHAR(10) NOT NULL CHECK (type IN ('in','out')),
    quantity INTEGER NOT NULL,
    unit_price DECIMAL(10,2),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_members_user_id ON members(user_id);
CREATE INDEX idx_trainers_user_id ON trainers(user_id);
CREATE INDEX idx_membership_cards_member_id ON membership_cards(member_id);
CREATE INDEX idx_body_tests_member_id ON body_tests(member_id);
CREATE INDEX idx_check_ins_member_id ON check_ins(member_id);
CREATE INDEX idx_trainer_schedules_trainer_date ON trainer_schedules(trainer_id, date);
CREATE INDEX idx_pt_bookings_trainer ON pt_bookings(trainer_id, start_time);
CREATE INDEX idx_pt_bookings_member ON pt_bookings(member_id);
CREATE INDEX idx_group_classes_start_time ON group_classes(start_time);
CREATE INDEX idx_group_bookings_class ON group_bookings(group_class_id);
CREATE INDEX idx_notifications_user ON notifications(user_id, is_read);
CREATE INDEX idx_stock_records_product ON stock_records(product_id);
```

## 7. Docker部署架构

```yaml
# docker-compose.yml 服务组成
services:
  - frontend (Nginx): 托管前端静态资源 + 反向代理API请求
  - backend (Express): RESTful API服务
  - postgres (PostgreSQL 15): 主数据库
  - redis (Redis 7): 缓存与会话管理
```

所有服务通过 `docker-compose up -d` 一键启动，Nginx对外暴露80端口。
