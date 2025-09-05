# 编码规范

统一的编码规范确保代码质量、可维护性和团队协作效率。基于业界最佳实践和工具自动化。

## 通用规范

### 语言标准

- **TypeScript 5.0+** - 严格模式，所有代码必须类型化
- **ECMAScript 2022+** - 使用现代 JavaScript 特性
- **Node.js 18+** - 支持最新语言特性

### 代码格式化

- **Prettier** - 自动代码格式化
- **EditorConfig** - 跨编辑器代码风格统一
- **自动修复** - 保存时自动格式化

## TypeScript 规范

### 类型定义

```typescript
// ✅ 正确：明确的类型定义
interface User {
  readonly id: number;
  email: string;
  role: 'creator' | 'fan' | 'admin';
  profile?: UserProfile;
  createdAt: Date;
}

// ✅ 正确：API错误响应格式
interface ApiErrorResponse {
  code: string;
  message: string;
  details?: unknown;
}

// ❌ 错误：使用 any
function processUser(user: any) {
  return user.email;
}

// ✅ 正确：具体类型
function processUser(user: User): string {
  return user.email;
}
```

### 类型导入导出

```typescript
// ✅ 正确：类型导入
import type { User, Project } from '@fans/shared-types';
import { UserService } from './user.service';

// ✅ 正确：类型导出
export type { User, Project };
export { UserService };
```

### 枚举使用

```typescript
// ✅ 正确：const enum（编译时内联）
const enum UserRole {
  CREATOR = 'creator',
  FAN = 'fan',
  ADMIN = 'admin',
}

// ✅ 正确：Union Types（推荐）
type UserRole = 'creator' | 'fan' | 'admin';

// ❌ 错误：数字枚举（不够语义化）
enum UserRole {
  CREATOR,
  FAN,
  ADMIN,
}
```

### 配置文件

```json
// tsconfig.json
{
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": true,
    "noImplicitReturns": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "exactOptionalPropertyTypes": true
  }
}
```

## 前端规范 (React + Next.js)

### 组件定义

```typescript
// ✅ 正确：函数组件 + TypeScript
interface ButtonProps {
  variant?: 'primary' | 'secondary' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
}

export function Button({
  variant = 'primary',
  size = 'md',
  children,
  onClick,
  disabled = false
}: ButtonProps) {
  const baseClasses = 'font-medium rounded-md transition-colors';
  const variantClasses = {
    primary: 'bg-blue-600 text-white hover:bg-blue-700',
    secondary: 'bg-gray-200 text-gray-900 hover:bg-gray-300',
    danger: 'bg-red-600 text-white hover:bg-red-700',
  };
  const sizeClasses = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-6 py-3 text-lg',
  };

  return (
    <button
      className={`${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]}`}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  );
}
```

### Hooks 规范

```typescript
// ✅ 正确：自定义 Hook
interface UseApiOptions<T> {
  url: string;
  enabled?: boolean;
  onSuccess?: (data: T) => void;
  onError?: (error: Error) => void;
}

export function useApi<T>({ url, enabled = true, onSuccess, onError }: UseApiOptions<T>) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!enabled) return;

    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await fetch(url);
        const result = await response.json();
        setData(result.data);
        onSuccess?.(result.data);
      } catch (err) {
        const error = err instanceof Error ? err : new Error('Unknown error');
        setError(error);
        onError?.(error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [url, enabled, onSuccess, onError]);

  return { data, loading, error };
}
```

### 页面组件规范

```typescript
// ✅ 正确：Next.js 页面组件
import type { Metadata } from 'next';

interface ProjectPageProps {
  params: { id: string };
  searchParams: { tab?: string };
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const project = await getProject(params.id);

  return {
    title: `${project.title} - 粉丝创作者平台`,
    description: project.description,
  };
}

export default async function ProjectPage({ params, searchParams }: ProjectPageProps) {
  const project = await getProject(params.id);
  const activeTab = searchParams.tab || 'overview';

  return (
    <div>
      <ProjectHeader project={project} />
      <ProjectTabs activeTab={activeTab} />
      <ProjectContent project={project} activeTab={activeTab} />
    </div>
  );
}
```

## 后端规范 (NestJS)

### 控制器规范

```typescript
// ✅ 正确：控制器结构
@Controller('projects')
@UseGuards(JwtAuthGuard)
@ApiTags('projects')
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  @Get()
  @ApiOperation({ summary: '获取项目列表' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async findAll(@Query() query: FindProjectsDto, @CurrentUser() user: User): Promise<Project[]> {
    const projects = await this.projectsService.findAll(query, user);
    return projects;
  }

  @Post()
  @UseRoles('creator')
  @ApiOperation({ summary: '创建项目' })
  async create(
    @Body() createProjectDto: CreateProjectDto,
    @CurrentUser() user: User,
  ): Promise<Project> {
    const project = await this.projectsService.create(createProjectDto, user);
    return project;
  }
}
```

### API 响应格式规范

**成功响应（200-299）：** 直接返回数据

```typescript
// ✅ 正确：成功响应直接返回数据
@Get(':id')
async findOne(@Param('id') id: string): Promise<Project> {
  return this.projectsService.findOne(id);
}

// ✅ 正确：列表响应
@Get()
async findAll(): Promise<Project[]> {
  return this.projectsService.findAll();
}
```

**错误响应（400+）：** 返回错误信息结构

```typescript
// ✅ 正确：错误响应格式
{
  "code": "VALIDATION_FAILED",
  "message": "项目标题不能为空",
  "details": {
    "field": "title",
    "value": "",
    "constraint": "isNotEmpty"
  }
}

// ✅ 正确：业务错误
{
  "code": "PROJECT_NOT_FOUND",
  "message": "项目不存在或已被删除"
}
```

### 服务规范

```typescript
// ✅ 正确：服务结构
@Injectable()
export class ProjectsService {
  constructor(
    @InjectRepository(Project)
    private readonly projectRepository: Repository<Project>,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  async findAll(query: FindProjectsDto, user: User): Promise<PaginatedResult<Project>> {
    const queryBuilder = this.projectRepository
      .createQueryBuilder('project')
      .leftJoinAndSelect('project.creator', 'creator');

    // 权限过滤
    if (user.role === 'fan') {
      queryBuilder.where('project.status = :status', { status: 'active' });
    }

    // 分页
    const { page = 1, limit = 10 } = query;
    queryBuilder.skip((page - 1) * limit).take(limit);

    const [items, total] = await queryBuilder.getManyAndCount();

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async create(dto: CreateProjectDto, creator: User): Promise<Project> {
    const project = this.projectRepository.create({
      ...dto,
      creator,
      status: 'draft',
    });

    await this.projectRepository.save(project);

    // 发布事件
    this.eventEmitter.emit('project.created', { project, creator });

    return project;
  }
}
```

### DTO 规范

```typescript
// ✅ 正确：DTO 定义
export class CreateProjectDto {
  @ApiProperty({ description: '项目标题', maxLength: 200 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  title: string;

  @ApiProperty({ description: '项目描述' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ description: '目标金额', minimum: 0 })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  targetAmount: number;

  @ApiProperty({ description: '项目类型', enum: ['product', 'event'] })
  @IsEnum(['product', 'event'])
  type: 'product' | 'event';

  @ApiProperty({ description: '项目图片', type: [String] })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  images?: string[];
}
```

### 实体规范

```typescript
// ✅ 正确：实体定义
@Entity('projects')
export class Project {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 200 })
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  targetAmount: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  currentAmount: number;

  @Column({ type: 'enum', enum: ['product', 'event'] })
  type: 'product' | 'event';

  @Column({
    type: 'enum',
    enum: ['draft', 'active', 'funded', 'fulfilled', 'cancelled'],
    default: 'draft',
  })
  status: 'draft' | 'active' | 'funded' | 'fulfilled' | 'cancelled';

  @ManyToOne(() => User, (user) => user.projects)
  @JoinColumn({ name: 'creator_id' })
  creator: User;

  @OneToMany(() => Order, (order) => order.project)
  orders: Order[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
```

## 命名规范

### 文件命名

```
// 组件文件
UserProfile.tsx           // React 组件 (PascalCase)
user-profile.component.tsx // Angular 风格 (不使用)

// Hook 文件
useAuth.ts                 // React Hook (camelCase + use前缀)
use-local-storage.ts      // kebab-case (不推荐)

// 工具函数
formatDate.ts             // 工具函数 (camelCase)
api-client.ts             // kebab-case (可选)

// 类型定义
user.types.ts             // 类型定义
User.types.ts             // PascalCase (不推荐)

// 服务文件
users.service.ts          // NestJS 服务 (kebab-case)
UsersService.ts           # PascalCase (不推荐)
```

### 变量命名

```typescript
// ✅ 正确：驼峰命名
const userId = 1;
const isAuthenticated = true;
const userProfile = { name: 'John' };

// ✅ 正确：常量大写
const API_BASE_URL = 'https://api.example.com';
const MAX_UPLOAD_SIZE = 5 * 1024 * 1024; // 5MB

// ✅ 正确：布尔值前缀
const isLoading = false;
const hasPermission = true;
const canEdit = user.role === 'admin';

// ❌ 错误：下划线命名（非常量）
const user_id = 1;
const is_authenticated = true;
```

### 函数命名

```typescript
// ✅ 正确：动词开头，语义明确
function getUserById(id: number): Promise<User | null> {}
function createProject(data: CreateProjectDto): Promise<Project> {}
function validateEmail(email: string): boolean {}
function formatCurrency(amount: number): string {}

// ✅ 正确：事件处理函数
function handleSubmit(event: FormEvent) {}
function onUserLogin(user: User) {}

// ❌ 错误：语义不清
function user(id: number) {} // 应该是 getUser 或 findUser
function data() {} // 应该说明获取什么数据
```

## 错误处理规范

### 前端错误处理

```typescript
// ✅ 正确：统一错误处理
class ApiError extends Error {
  constructor(
    message: string,
    public code: number,
    public details?: unknown,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function apiCall<T>(url: string): Promise<T> {
  try {
    const response = await fetch(url);

    if (!response.ok) {
      const error = await response.json();
      throw new ApiError(error.message, response.status, error);
    }

    return await response.json();
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    throw new ApiError('Network error', 0, error);
  }
}
```

### 后端错误处理

```typescript
// ✅ 正确：自定义异常
export class BusinessException extends HttpException {
  constructor(message: string, code?: string) {
    super(
      {
        code: code || 'BUSINESS_ERROR',
        message,
        timestamp: new Date().toISOString(),
      },
      HttpStatus.BAD_REQUEST,
    );
  }
}

// ✅ 正确：全局异常过滤器
@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Internal server error';

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();
      message =
        typeof exceptionResponse === 'string'
          ? exceptionResponse
          : (exceptionResponse as any).message;
    }

    response.status(status).json({
      code: status,
      message,
      timestamp: new Date().toISOString(),
      path: ctx.getRequest().url,
    });
  }
}
```

## 测试规范

### 单元测试

```typescript
// ✅ 正确：测试结构
describe('UsersService', () => {
  let service: UsersService;
  let repository: Repository<User>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: getRepositoryToken(User),
          useValue: {
            find: jest.fn(),
            findOne: jest.fn(),
            create: jest.fn(),
            save: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
    repository = module.get<Repository<User>>(getRepositoryToken(User));
  });

  describe('findById', () => {
    it('should return a user when found', async () => {
      // Arrange
      const userId = 1;
      const expectedUser = { id: userId, email: 'test@example.com' };
      jest.spyOn(repository, 'findOne').mockResolvedValue(expectedUser as User);

      // Act
      const result = await service.findById(userId);

      // Assert
      expect(result).toEqual(expectedUser);
      expect(repository.findOne).toHaveBeenCalledWith({ where: { id: userId } });
    });

    it('should throw error when user not found', async () => {
      // Arrange
      jest.spyOn(repository, 'findOne').mockResolvedValue(null);

      // Act & Assert
      await expect(service.findById(999)).rejects.toThrow('User not found');
    });
  });
});
```

## Git 提交规范

### Conventional Commits

```bash
# 格式：<type>(<scope>): <description>
feat(auth): add JWT token refresh mechanism
fix(api): resolve user registration validation error
docs(readme): update installation instructions
style(ui): improve button hover states
refactor(db): optimize user query performance
test(users): add unit tests for user service
chore(deps): update dependencies to latest versions
```

### 提交类型

- **feat** - 新功能
- **fix** - 修复bug
- **docs** - 文档更新
- **style** - 代码格式修改
- **refactor** - 代码重构
- **test** - 测试相关
- **chore** - 构建配置等

## 配置文件

### .eslintrc.js

```javascript
module.exports = {
  parser: '@typescript-eslint/parser',
  parserOptions: {
    project: 'tsconfig.json',
    tsconfigRootDir: __dirname,
    sourceType: 'module',
  },
  plugins: ['@typescript-eslint/eslint-plugin'],
  extends: [
    '@typescript-eslint/recommended',
    '@typescript-eslint/recommended-requiring-type-checking',
  ],
  root: true,
  env: {
    node: true,
    jest: true,
  },
  ignorePatterns: ['.eslintrc.js'],
  rules: {
    '@typescript-eslint/interface-name-prefix': 'off',
    '@typescript-eslint/explicit-function-return-type': 'error',
    '@typescript-eslint/explicit-module-boundary-types': 'error',
    '@typescript-eslint/no-explicit-any': 'error',
    '@typescript-eslint/no-unused-vars': 'error',
  },
};
```

### .prettierrc

```json
{
  "singleQuote": true,
  "trailingComma": "all",
  "tabWidth": 2,
  "semi": true,
  "printWidth": 100,
  "endOfLine": "lf"
}
```

这些编码规范通过工具自动化执行，确保代码质量和团队协作效率。所有规范都可以通过 ESLint、Prettier 和 TypeScript 编译器自动检查和修复。
