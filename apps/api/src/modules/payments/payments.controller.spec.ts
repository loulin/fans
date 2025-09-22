import { PaymentsController } from './payments.controller';

describe('PaymentsController', () => {
  it('returns settlement placeholder data', () => {
    const controller = new PaymentsController();

    expect(controller.getSettlements()).toEqual({
      message: '示例数据：结算清单',
      items: [],
    });
  });
});
