import { OrdersController } from './orders.controller';

describe('OrdersController', () => {
  it('acknowledges order submission payload', () => {
    const controller = new OrdersController();
    const payload = { projectId: 1, amount: 99 };

    expect(controller.createOrder(payload)).toEqual({
      message: '订单创建请求已接收',
      payload,
    });
  });
});
