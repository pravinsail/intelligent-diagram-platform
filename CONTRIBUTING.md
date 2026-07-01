# Contributing to Diagram Compiler Platform

Thank you for your interest in contributing to the Diagram Compiler Platform! This document provides guidelines and information for contributors.

## 🚀 Getting Started

### Prerequisites

- Node.js 20+
- pnpm 8+
- Docker & Docker Compose
- Git

### Development Setup

1. **Fork and clone the repository:**
   ```bash
   git clone https://github.com/your-username/diagram-compiler-platform.git
   cd diagram-compiler-platform
   ```

2. **Install dependencies:**
   ```bash
   pnpm install
   ```

3. **Set up environment:**
   ```bash
   cp env.example .env.local
   # Edit .env.local with your configuration
   ```

4. **Start development environment:**
   ```bash
   pnpm docker:up
   pnpm dev
   ```

## 📋 Development Workflow

### Branch Strategy

- `main`: Production-ready code
- `develop`: Integration branch for features
- `feature/*`: New features
- `bugfix/*`: Bug fixes
- `hotfix/*`: Critical production fixes

### Making Changes

1. **Create a feature branch:**
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. **Make your changes:**
   - Write clean, readable code
   - Add tests for new functionality
   - Update documentation as needed
   - Follow the coding standards

3. **Test your changes:**
   ```bash
   pnpm lint
   pnpm type-check
   pnpm test
   pnpm build
   ```

4. **Commit your changes:**
   ```bash
   git add .
   git commit -m "feat: add new feature"
   ```

5. **Push and create PR:**
   ```bash
   git push origin feature/your-feature-name
   ```

## 🎯 Areas for Contribution

### High Priority

- **Core Services**: Policy engine, LLM orchestrator, diagram compiler
- **API Gateway**: REST endpoints, authentication, rate limiting
- **Web App**: React components, user interface
- **CLI/SDK**: Command-line interface, JavaScript SDK
- **Testing**: Unit tests, integration tests, E2E tests
- **Documentation**: API docs, user guides, examples

### Medium Priority

- **Admin Console**: Operations dashboard
- **Monitoring**: Metrics, logging, tracing
- **Security**: Authentication, authorization, input validation
- **Performance**: Caching, optimization, scaling
- **DevOps**: CI/CD, deployment, infrastructure

### Low Priority

- **Mobile Apps**: React Native, Flutter
- **Desktop Apps**: Electron, Tauri
- **Integrations**: Third-party services, APIs
- **Advanced Features**: AI training, custom models

## 🧪 Testing Guidelines

### Test Types

1. **Unit Tests**: Test individual functions and classes
2. **Integration Tests**: Test service interactions
3. **E2E Tests**: Test complete workflows
4. **Golden File Tests**: Test sample inputs → expected outputs

### Writing Tests

```typescript
// Example unit test
describe('PolicyEngine', () => {
  it('should enforce strict mode constraints', () => {
    const engine = new PolicyEngine();
    const config = { mode: 'strict', temperature: 0.8 };
    const result = engine.validatePolicy(config);
    
    expect(result.allowed).toBe(false);
    expect(result.violations).toContain('Temperature too high for strict mode');
  });
});
```

### Test Commands

```bash
# Run all tests
pnpm test

# Run specific test file
pnpm test policy-engine.test.ts

# Run tests with coverage
pnpm test --coverage

# Run tests in watch mode
pnpm test --watch
```

## 📝 Coding Standards

### TypeScript

- Use strict mode
- Prefer interfaces over types
- Use proper typing for all functions
- Avoid `any` type

### Code Style

- Use ESLint and Prettier
- Follow conventional commits
- Write self-documenting code
- Add JSDoc comments for public APIs

### File Organization

```
src/
├── controllers/     # HTTP controllers
├── services/       # Business logic
├── models/         # Data models
├── utils/          # Utility functions
├── types/          # TypeScript types
└── tests/          # Test files
```

### Naming Conventions

- **Files**: kebab-case (`user-service.ts`)
- **Classes**: PascalCase (`UserService`)
- **Functions**: camelCase (`getUserById`)
- **Constants**: UPPER_SNAKE_CASE (`API_BASE_URL`)
- **Interfaces**: PascalCase with `I` prefix (`IUser`)

## 🔍 Code Review Process

### Before Submitting

- [ ] Code follows style guidelines
- [ ] All tests pass
- [ ] No linting errors
- [ ] Documentation updated
- [ ] Commit messages are clear

### Review Checklist

- [ ] Code is readable and maintainable
- [ ] Tests cover new functionality
- [ ] Performance implications considered
- [ ] Security implications reviewed
- [ ] Documentation is accurate

### Review Guidelines

- Be constructive and respectful
- Focus on code quality, not personal preferences
- Explain the reasoning behind suggestions
- Approve when ready, request changes when needed

## 🐛 Bug Reports

### Before Reporting

1. Check existing issues
2. Try to reproduce the bug
3. Gather relevant information

### Bug Report Template

```markdown
**Describe the bug**
A clear description of what the bug is.

**To Reproduce**
Steps to reproduce the behavior.

**Expected behavior**
What you expected to happen.

**Environment**
- OS: [e.g. macOS, Windows, Linux]
- Node.js version: [e.g. 20.0.0]
- pnpm version: [e.g. 8.0.0]

**Additional context**
Any other relevant information.
```

## 💡 Feature Requests

### Before Requesting

1. Check existing feature requests
2. Consider the scope and complexity
3. Think about implementation approach

### Feature Request Template

```markdown
**Is your feature request related to a problem?**
A clear description of the problem.

**Describe the solution you'd like**
A clear description of what you want to happen.

**Describe alternatives you've considered**
Any alternative solutions or workarounds.

**Additional context**
Any other context about the feature request.
```

## 📚 Documentation

### Types of Documentation

1. **API Documentation**: OpenAPI/Swagger specs
2. **User Guides**: Step-by-step tutorials
3. **Developer Docs**: Architecture, setup, contribution
4. **Code Comments**: Inline documentation

### Writing Documentation

- Use clear, concise language
- Include code examples
- Keep it up to date
- Use proper formatting (Markdown)

## 🚀 Release Process

### Versioning

We use [Semantic Versioning](https://semver.org/):
- **MAJOR**: Breaking changes
- **MINOR**: New features (backward compatible)
- **PATCH**: Bug fixes (backward compatible)

### Release Steps

1. Update version numbers
2. Update CHANGELOG.md
3. Create release PR
4. Merge to main
5. Create GitHub release
6. Publish to npm (if applicable)

## 🤝 Community Guidelines

### Code of Conduct

- Be respectful and inclusive
- Focus on constructive feedback
- Help others learn and grow
- Follow the golden rule

### Getting Help

- **GitHub Issues**: Bug reports and feature requests
- **GitHub Discussions**: Questions and general discussion
- **Discord**: Real-time chat and support
- **Email**: support@diagram-compiler.com

## 📄 License

By contributing, you agree that your contributions will be licensed under the MIT License.

## 🙏 Recognition

Contributors will be recognized in:
- README.md contributors section
- Release notes
- Annual contributor awards
- Conference presentations

Thank you for contributing to the Diagram Compiler Platform! 🎉
