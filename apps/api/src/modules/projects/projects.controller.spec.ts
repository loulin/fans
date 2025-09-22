import { ProjectsController } from './projects.controller';

describe('ProjectsController', () => {
  it('echoes payload and wraps confirmation message', () => {
    const controller = new ProjectsController();
    const payload = { title: '新项目', goal: 1000 };

    expect(controller.createProject(payload)).toEqual({
      message: '项目创建请求已接收',
      payload,
    });
  });
});
