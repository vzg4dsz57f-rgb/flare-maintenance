/**
 * Flare Maintenance App — Cleaning supplies: the monthly count (from the 25th), the order, budget, approval and the purchase list.
 * Loaded after store.js. The server (Cleaning*.gs) checks every rule again; prices and budgets come only from the server.
 */
(function () {
  const I18N = window.FLARE_I18N;
  const API = window.FLARE_API;
  const APP = window.FLARE_APP;
  const EXT = window.FLARE_EXT;
  const esc = APP.esc;

  // ---------------------------------------------------------------- wording
  const TX = {
    ar: {
      title: 'أدوات النظافة', refresh: 'تحديث', cancel: 'إلغاء', close: 'إغلاق', save: 'حفظ', saved: 'تم الحفظ', all: 'الكل', search: 'ابحث عن صنف', back: 'رجوع', total: 'الإجمالي', excel: 'Excel', done: 'تم', cur: 'د.ك',
      sec: { CLIENT: 'أدوات العملاء', CLEANING: 'أدوات التنظيف', ACCESSORY: 'إكسسوارات' }, units: { CTN: 'كرتون', PKT: 'باكيت', KG: 'كيلو', GAL: 'جالون', BTL: 'عبوة', EA: 'حبة', BAG: 'كيس' },
      st: { Pending: 'بانتظار الموافقة', Approved: 'تمت الموافقة', Bought: 'تم الشراء، بانتظار الاستلام', Returned: 'أُعيد للتعديل', Received: 'تم الاستلام' },
      orderFor: 'طلب شهر', noBranch: 'لم يُحدد لك فرع بعد. تواصل مع مدير الخدمات العامة.', stepCount: '1. جرد الموجود', stepOrder: '2. طلب الشهر الجديد',
      countHint: 'اكتب الكمية الموجودة في الفرع الآن. يمكن كتابة نصف كرتون 0.5. الصنف الذي تتركه فارغاً يُسجل صفراً.', countStart: 'ابدأ الجرد', countEdit: 'تعديل الجرد', countSave: 'حفظ الجرد', countDone: 'تم الجرد', countNone: 'لم يتم الجرد بعد',
      countConfirm: 'حفظ الجرد؟', countBlank: 'أصناف بدون كمية ستُسجل صفراً', countFilled: 'أصناف كُتبت كميتها', countSaved: 'تم حفظ الجرد. يمكنك الآن طلب الشهر الجديد.', orderAfter: 'يُفتح الطلب بعد حفظ الجرد.',
      orderStart: 'ابدأ الطلب', orderEdit: 'تعديل الطلب', orderSend: 'إرسال الطلب', orderReview: 'مراجعة وإرسال', orderSent: 'تم إرسال الطلب', orderSentOk: 'تم تسجيل الطلب واعتماده', nothing: 'اكتب كمية صنف واحد على الأقل.', whole: 'هذا الصنف يُطلب بعدد صحيح.',
      have: 'الموجود', used: 'استهلاك الشهر الماضي', usedNote: 'الاستهلاك محسوب من مشتريات الشهر الماضي ناقص الموجود الآن، لعدم وجود جرد سابق.', recheck: 'راجع الجرد: الموجود أكثر من المتوقع', price: 'السعر', budget: 'الميزانية', left: 'المتبقي', over: 'زيادة عن ميزانية القسمين', both: 'القسمان معاً', secCovered: 'مغطى من القسم الآخر', secOver: 'أكثر من ميزانية القسم', noBudget: 'لم تُحدد ميزانية', outBudget: 'خارج الميزانية',
      overNote: 'يمكنك إرسال الطلب، وستظهر الزيادة لمدير الخدمات العامة.', note: 'ملاحظة، أو صنف غير موجود في القائمة (اختياري)', noItems: 'لا توجد أصناف مطابقة.', asked: 'المطلوب', stockBy: 'الموجود حسب جرد', notCounted: 'لم يُجرد', stockOnly: 'موجود عند الفرع ولم يُطلب', approvedQty: 'المعتمد', receivedQty: 'المستلم', items: 'صنف',
      approve: 'موافقة', ret: 'إعادة للتعديل', editItems: 'تعديل أو إلغاء صنف', saveApproved: 'حفظ التعديلات', saveOnly: 'حفظ التعديلات بدون موافقة', cancelItem: 'إلغاء الصنف', restoreItem: 'استرجاع', itemOff: 'ملغي', chgItems: 'أصناف معدلة', offItems: 'أصناف ملغاة', orderChg: 'تم تعديل هذا الطلب.', nowQty: 'بعد تعديل المدير', receive: 'تأكيد الاستلام', receiveHint: 'يظهر هنا ما تم شراؤه فقط. اكتب ما وصل فعلاً، وإذا وصل كل شيء فاضغط تأكيد مباشرة.', history: 'الطلبات السابقة', by: 'بواسطة', decided: 'قرار', reason: 'السبب', receivedBy: 'استلمه', fromSheet: 'من شيت المشتريات',
      board: 'المتابعة', buy: 'كشف الشراء', budgetTab: 'الميزانية', productsTab: 'الأصناف', month: 'الشهر', branch: 'الفرع', count: 'الجرد', order: 'الطلب', yes: 'تم', no: 'لم يتم', notSent: 'لم يُرسل', allBranches: 'كل الفروع', ordered: 'قيمة الطلبات',
      buyNone: 'لا توجد طلبات معتمدة لهذا الشهر.', buyPending: 'طلبات لم تُعتمد بعد ولا تظهر في الكشف', supplier: 'المورد', product: 'الصنف', unit: 'الوحدة', pack: 'التعبئة', qty: 'الكمية', value: 'القيمة', excelFail: 'تعذر تجهيز ملف Excel. تأكد من الاتصال بالإنترنت.',
      year: 'السنة', yearTotal: 'إجمالي السنة', changeTotal: 'تغيير إجمالي السنة', changeTotalHint: 'يُوزع الإجمالي الجديد على كل الفروع والشهور بالنسب الحالية نفسها.', newTotal: 'الإجمالي الجديد (د.ك)', editBranch: 'اختر فرعاً لتعديل ميزانيته', budgetHint: 'اترك الخانة فارغة إذا لم تكن هناك ميزانية لهذا الشهر.', noYear: 'لا توجد ميزانية لهذه السنة بعد. اختر فرعاً وأدخل ميزانيته.',
      newProduct: '+ صنف جديد', editProduct: 'تعديل الصنف', nameAr: 'الاسم بالعربية', nameEn: 'الاسم بالإنجليزية', section: 'القسم', visible: 'ظاهر في القائمة', hidden: 'مخفي', refreshed: 'تم تحديث الشاشة.',
      suppliersTab: 'الموردون', logTab: 'سجل التعديلات', newSupplier: '+ شركة جديدة', editSupplier: 'تعديل الشركة', supplierName: 'اسم الشركة', supplierOn: 'تظهر عند اختيار المورد', supplierProducts: 'صنف', noSupplier: 'بدون مورد',
      renameHint: 'الاسم الجديد يُكتب على أصناف هذه الشركة كلها.', was: 'كان', editLine: 'تعديل السعر والكمية', editLineHint: 'السعر الجديد يُطبق على طلبات كل الفروع المذكورة هنا.', alsoList: 'استخدم السعر الجديد في قائمة الأصناف أيضاً', wasTotal: 'كان الإجمالي', nowTotal: 'وأصبح',
      tapEdit: 'اضغط على الصنف لتعديل سعره أو كميته.', lineClosed: 'تم تسجيل شراء هذا الصنف. للتصحيح افتح تسجيل الشراء.', orderNotes: 'ملاحظات الطلبات', buyChanged: 'عدّل مسؤول المشتريات هذا الطلب بعد موافقتك.', seenChange: 'اطلعت على التعديل', changedTag: 'عدّلته المشتريات', priceOrderHint: 'السعر هنا لهذا الطلب فقط. لتغيير سعر الطلبات القادمة عدّله من الأصناف.',
      reportTab: 'التقرير', priceFrom: 'يبدأ السعر الجديد من تاريخ', priceFromHint: 'الطلبات المرسلة قبل هذا التاريخ تبقى بسعرها القديم.', priceHist: 'تاريخ السعر', fromDay: 'من', changedTo: 'تغير السعر من', willChange: 'سيتغير السعر من', cancelPlan: 'إلغاء', planned: 'لم يبدأ بعد', priceChanges: 'الأسعار التي تغيرت', noPriceChanges: 'لم يتغير أي سعر في هذه الفترة.', period: 'الفترة', bought: 'ما تم اعتماد شرائه', editToday: 'السعر الجديد في قائمة الأصناف يبدأ من اليوم.', oldPrice: 'السعر القديم', newPrice: 'السعر الجديد',
      marked: 'تم تسجيل الشراء', notBought: 'لم يُسجل شراؤه بعد', boughtBy: 'اشتراه', finTab: 'طلبات الشراء', finNone: 'لا توجد طلبات تم شراؤها لهذا الشهر.', finChanged: 'تغيّر الإجمالي بعد الشراء.', finBought: 'ما تم شراؤه', finSheet: 'التغييرات بعد الشراء',
      spTitle: 'الميزانية والشراء', spBudget: 'الميزانية', spIn: 'تم شراؤه من الميزانية', spLeft: 'المتبقي من الميزانية', spOver: 'زيادة عن الميزانية', spAcc: 'إكسسوارات خارج الميزانية', spAll: 'مجموع الشراء', spWait: 'معتمد ولم يُشترَ بعد', spRest: 'فروع لا يوجد لها طلب معتمد', spNow: 'يشمل ما اخترته الآن قبل الحفظ.', spOf: 'من ميزانية', spFrom: 'من الميزانية',
      recTitle: 'تسجيل الشراء', recHint: 'سجّل ما اشتريته فقط. الصنف الذي لا تختار له شيئاً يبقى في القائمة لوقت آخر.', recAll: 'تم شراؤه', recPart: 'جزء منه', recNone: 'لم يُشترَ', recSup: 'تم شراء كل الأصناف هنا', recPrice: 'سعر الشراء', recPlace: 'المورد', recElse: '+ مورد جديد', recElseName: 'اسم المورد الجديد', recPick: 'اختر المورد', recTwo: '+ جزء من مورد آخر', recTwoT: 'من مورد آخر', recTwoQty: 'الكمية من المورد الآخر', recTwoHint: 'الباقي يُسجل على المورد الأول.', recTwoOff: 'إلغاء المورد الآخر', recTwoNeed: 'اكتب الكمية من المورد الآخر.', recTwoMany: 'الكمية من المورد الآخر يجب أن تكون أقل من الكمية المشتراة.', recReason: 'السبب', pickReason: 'اختر السبب', recNote: 'ملاحظة', recLater: 'سيُشترى لاحقاً', recShut: 'لن يُشترى', recSave: 'حفظ الشراء', recNothing: 'لا يوجد ما يُسجل الآن.', recOnce: 'المورد والسعر اللذان تختارهما هنا لهذا الشراء فقط.', recSum: 'تم شراؤه', recMissed: 'لم يُشترَ أو نقص', recDone: 'ما تم تسجيله', recFix: 'تصحيح', recFixTitle: 'تصحيح شراء صنف', recFixHint: 'ما تكتبه هنا يحل محل كل ما سُجل لهذا الصنف في هذا الفرع.', recQty: 'الكمية التي تم شراؤها', recNeedQty: 'اكتب الكمية التي تم شراؤها.', recNeedReason: 'اختر سبب عدم شراء', recNeedPlace: 'اختر المورد أو اكتب اسمه.', remains: 'متبقٍ للشراء', of: 'من', recCount: 'أصناف تم تسجيلها', recAllDone: 'تم تسجيل كل الأصناف',
      missT: 'لم يُشترَ أو نقص', missOpen: 'سيُشترى لاحقاً', missShut: 'لن يُشترى', missNone: 'الكمية زادت بعد الشراء', gotOf: 'تم شراء', boughtFrom: 'من', buyDiff: 'ما تم شراؤه يختلف عن الطلب المعتمد.', notRec: 'لم يُسجل شراؤه بعد', waitBuy: 'يظهر تأكيد الاستلام بعد تسجيل الشراء.', recvNow: 'وصل الآن', recvBefore: 'استُلم سابقاً', expNote: 'الأصناف التي لم يُسجل شراؤها بعد محسوبة بالكمية المعتمدة.', status: 'الحالة', noneBought: 'لم يُشترَ أي صنف من هذا الطلب.',
      why: { OUT: 'غير متوفر', LATE: 'تأخر المورد', PRICE: 'السعر أعلى من المتوقع', DIFFERENT: 'المتوفر غير مطابق', OTHER: 'سبب آخر' },
      logNone: 'لا توجد تعديلات بعد.', from: 'من', to: 'إلى',
      kinds: { PRICE: 'سعر الصنف', PRICE_CANCELLED: 'إلغاء سعر لم يبدأ', NAME: 'اسم الصنف', SECTION: 'قسم الصنف', UNIT: 'وحدة الصنف', PACK: 'تعبئة الصنف', SUPPLIER: 'مورد الصنف', SHOWN: 'إظهار صنف', HIDDEN: 'إخفاء صنف', NEW_PRODUCT: 'صنف جديد', NEW_SUPPLIER: 'شركة جديدة', SUPPLIER_NAME: 'اسم شركة', SUPPLIER_SHOWN: 'إظهار شركة', SUPPLIER_HIDDEN: 'إخفاء شركة', ORDER_PRICE: 'سعر في طلب', ORDER_QTY: 'كمية في طلب', BOUGHT: 'تم شراء طلب بقيمة', MISSED: 'لم يُشترَ أو نقص', BUY_PRICE: 'سعر الشراء', BUY_PLACE: 'مكان الشراء', BUY_FIXED: 'تصحيح كمية الشراء' },
      errors: { CLEAN_NOT_BOUGHT_YET: 'لم يُسجل شراء هذا الطلب بعد.', CLEAN_REASON_REQUIRED: 'اختر سبب عدم الشراء، أو اكتبه.', CLEAN_BOUGHT_TOO_MANY: 'الكمية أكبر من المطلوب شراؤه.', CLEAN_BOUGHT_UNDER_RECEIVED: 'استلم الفرع كمية أكبر من هذه.', CLEAN_LINE_BOUGHT: 'تم تسجيل شراء هذا الصنف. صحّحه من شاشة تسجيل الشراء.', CLEAN_UNDER_BOUGHT: 'الكمية أقل مما تم شراؤه بالفعل.', CLEAN_QTY_INVALID: 'إحدى الكميات غير صحيحة.', CLEAN_MONTH_INVALID: 'الشهر غير صحيح.', CLEAN_MONTH_CLOSED: 'بدأ شهر طلب جديد. تم تحديث الشاشة.', CLEAN_COUNT_EMPTY: 'اكتب كمية صنف واحد على الأقل.', CLEAN_COUNT_FIRST: 'احفظ الجرد أولاً.', CLEAN_ORDER_LOCKED: 'تم اعتماد طلب هذا الشهر، ولا يمكن تعديله الآن.', CLEAN_ORDER_EMPTY: 'اكتب كمية صنف واحد على الأقل.',
        CLEAN_ORDER_CHANGED: 'تغير هذا الطلب. تم تحديث الشاشة.', CLEAN_ORDER_NOT_FOUND: 'الطلب غير موجود.', CLEAN_PRODUCT_NOT_FOUND: 'أحد الأصناف لم يعد في القائمة. تم تحديث الشاشة.', CLEAN_PRODUCT_EXISTS: 'هذا الصنف موجود في القائمة.', CLEAN_PRICE_REQUIRED: 'اكتب السعر.', CLEAN_RECEIVED_TOO_MANY: 'الكمية المستلمة أكبر مما تم شراؤه.', CLEAN_NO_BUDGET: 'لا توجد ميزانية لهذه السنة بعد.', CLEAN_SUPPLIER_NAME: 'اكتب اسم الشركة.', CLEAN_DATE_INVALID: 'التاريخ غير صحيح.', CLEAN_DATE_PAST: 'اختر تاريخ اليوم أو بعده، حتى تبقى الطلبات السابقة بأسعارها.', CLEAN_ORDER_OLD: 'انتهى شهر هذا الطلب، ولا يمكن تعديل أسعاره أو كمياته.', CLEAN_PRICE_STARTED: 'بدأ هذا السعر بالفعل. حدّث الشاشة.', CLEAN_SUPPLIER_EXISTS: 'هذه الشركة موجودة في القائمة.', CLEAN_SUPPLIER_NOT_FOUND: 'الشركة غير موجودة. حدّث الشاشة.' }
    },
    en: {
      title: 'Cleaning supplies', refresh: 'Refresh', cancel: 'Cancel', close: 'Close', save: 'Save', saved: 'Saved', all: 'All', search: 'Search for an item', back: 'Back', total: 'Total', excel: 'Excel', done: 'Done', cur: 'KWD',
      sec: { CLIENT: 'Client items', CLEANING: 'Cleaning tools', ACCESSORY: 'Accessories' }, units: { CTN: 'carton', PKT: 'packet', KG: 'kg', GAL: 'gallon', BTL: 'bottle', EA: 'pc', BAG: 'bag' },
      st: { Pending: 'Waiting for approval', Approved: 'Approved', Bought: 'Bought, waiting for receipt', Returned: 'Returned to edit', Received: 'Received' },
      orderFor: 'Order for', noBranch: 'No branch has been set for you yet. Contact the GS Manager.', stepCount: '1. Count what you have', stepOrder: '2. Order for the new month',
      countHint: 'Enter the quantity in the branch now. Half a carton is 0.5. An item left empty is recorded as zero.', countStart: 'Start the count', countEdit: 'Edit the count', countSave: 'Save the count', countDone: 'Counted', countNone: 'Not counted yet',
      countConfirm: 'Save the count?', countBlank: 'items without a quantity, recorded as zero', countFilled: 'items with a quantity', countSaved: 'Count saved. You can now order for the new month.', orderAfter: 'The order opens once the count is saved.',
      orderStart: 'Start the order', orderEdit: 'Edit the order', orderSend: 'Send order', orderReview: 'Review and send', orderSent: 'Order sent', orderSentOk: 'Order recorded and approved', nothing: 'Enter a quantity for at least one item.', whole: 'This item is ordered in whole numbers.',
      have: 'In stock', used: 'Used last month', usedNote: 'Usage is last month\'s purchases minus what is there now, because there is no earlier count.', recheck: 'Check the count: more in stock than expected', price: 'Price', budget: 'Budget', left: 'Left', over: 'Over the budget of both sections', both: 'Both sections', secCovered: 'Covered by the other section', secOver: 'More than this section\'s budget', noBudget: 'No budget set', outBudget: 'Outside the budget',
      overNote: 'You can still send the order. The GS Manager will see the extra amount.', note: 'Note, or an item that is not in the list (optional)', noItems: 'No matching items.', asked: 'Ordered', stockBy: 'In stock, as counted on', notCounted: 'not counted', stockOnly: 'In stock but not ordered', approvedQty: 'Approved', receivedQty: 'Received', items: 'items',
      approve: 'Approve', ret: 'Return to edit', editItems: 'Change or cancel an item', saveApproved: 'Save changes', saveOnly: 'Save changes without approving', cancelItem: 'Cancel item', restoreItem: 'Bring back', itemOff: 'Cancelled', chgItems: 'Items changed', offItems: 'Items cancelled', orderChg: 'This order was changed.', nowQty: 'After the manager\'s change', receive: 'Confirm receipt', receiveHint: 'Only what was bought is shown here. Enter what really arrived. If everything arrived, just confirm.', history: 'Earlier orders', by: 'By', decided: 'Decision by', reason: 'Reason', receivedBy: 'Received by', fromSheet: 'From the purchase sheet',
      board: 'Follow-up', buy: 'Purchase list', budgetTab: 'Budget', productsTab: 'Items', month: 'Month', branch: 'Branch', count: 'Count', order: 'Order', yes: 'Done', no: 'Not done', notSent: 'Not sent', allBranches: 'All branches', ordered: 'Value of orders',
      buyNone: 'No approved orders for this month.', buyPending: 'orders are not approved yet and are not in this list', supplier: 'Supplier', product: 'Item', unit: 'Unit', pack: 'Pack', qty: 'Quantity', value: 'Value', excelFail: 'Could not prepare the Excel file. Check the internet connection.',
      year: 'Year', yearTotal: 'Year total', changeTotal: 'Change the year total', changeTotalHint: 'The new total is spread over all branches and months in the same shares as now.', newTotal: 'New total (KWD)', editBranch: 'Choose a branch to edit its budget', budgetHint: 'Leave a box empty if there is no budget for that month.', noYear: 'No budget for this year yet. Choose a branch and enter its budget.',
      newProduct: '+ New item', editProduct: 'Edit item', nameAr: 'Name in Arabic', nameEn: 'Name in English', section: 'Section', visible: 'Shown in the list', hidden: 'Hidden', refreshed: 'The screen was refreshed.',
      suppliersTab: 'Suppliers', logTab: 'Change log', newSupplier: '+ New company', editSupplier: 'Edit company', supplierName: 'Company name', supplierOn: 'Shown when choosing a supplier', supplierProducts: 'items', noSupplier: 'No supplier',
      renameHint: 'The new name is written on all items of this company.', was: 'was', editLine: 'Change price and quantity', editLineHint: 'The new price goes on the orders of all branches shown here.', alsoList: 'Use the new price in the item list too', wasTotal: 'The total was', nowTotal: 'and is now',
      tapEdit: 'Tap an item to change its price or quantity.', lineClosed: 'This item is recorded as bought. To correct it, open the purchase record.', orderNotes: 'Order notes', buyChanged: 'Purchasing changed this order after you approved it.', seenChange: 'I have seen the change', changedTag: 'Changed by purchasing', priceOrderHint: 'The price here is for this order only. To change it for coming orders, edit it in Items.',
      reportTab: 'Report', priceFrom: 'The new price starts on', priceFromHint: 'Orders sent before this date keep the old price.', priceHist: 'Price history', fromDay: 'From', changedTo: 'Price changed from', willChange: 'Price will change from', cancelPlan: 'Cancel', planned: 'Not started yet', priceChanges: 'Prices that changed', noPriceChanges: 'No price changed in this period.', period: 'Period', bought: 'Approved purchases', editToday: 'The new price in the item list starts today.', oldPrice: 'Old price', newPrice: 'New price',
      marked: 'Purchase recorded', notBought: 'Not recorded as bought yet', boughtBy: 'Bought by', finTab: 'Purchase orders', finNone: 'No orders were bought for this month.', finChanged: 'The total changed after buying.', finBought: 'Bought', finSheet: 'Changes after buying',
      spTitle: 'Budget and purchases', spBudget: 'Budget', spIn: 'Bought from the budget', spLeft: 'Left in the budget', spOver: 'Over the budget', spAcc: 'Accessories, outside the budget', spAll: 'Total bought', spWait: 'Approved, not bought yet', spRest: 'Branches with no approved order', spNow: 'Includes what you chose now, before saving.', spOf: 'of a budget of', spFrom: 'From the budget',
      recTitle: 'Record the purchase', recHint: 'Record only what you bought. An item you choose nothing for stays in the list for another time.', recAll: 'Bought', recPart: 'Part of it', recNone: 'Not bought', recSup: 'Everything here was bought', recPrice: 'Price paid', recPlace: 'Supplier', recElse: '+ New supplier', recElseName: 'Name of the new supplier', recPick: 'Choose the supplier', recTwo: '+ Part of it from another supplier', recTwoT: 'From another supplier', recTwoQty: 'Quantity from the other supplier', recTwoHint: 'The rest is recorded under the first supplier.', recTwoOff: 'Remove the other supplier', recTwoNeed: 'Enter the quantity from the other supplier.', recTwoMany: 'The quantity from the other supplier must be less than the quantity bought.', recReason: 'Reason', pickReason: 'Choose the reason', recNote: 'Note', recLater: 'Will be bought later', recShut: 'Will not be bought', recSave: 'Save the purchase', recNothing: 'Nothing to record now.', recOnce: 'The supplier and price you choose here are for this purchase only.', recSum: 'Bought', recMissed: 'Not bought, or in part', recDone: 'Recorded', recFix: 'Correct', recFixTitle: 'Correct the purchase of an item', recFixHint: 'What you enter here replaces everything recorded for this item in this branch.', recQty: 'Quantity bought', recNeedQty: 'Enter the quantity bought.', recNeedReason: 'Choose why it was not bought', recNeedPlace: 'Choose the supplier or enter its name.', remains: 'Still to buy', of: 'of', recCount: 'items recorded', recAllDone: 'All items recorded',
      missT: 'Not bought, or bought in part', missOpen: 'Will be bought later', missShut: 'Will not be bought', missNone: 'The quantity was raised after buying', gotOf: 'Bought', boughtFrom: 'From', buyDiff: 'What was bought differs from the approved order.', notRec: 'Not recorded as bought yet', waitBuy: 'You can confirm receipt once the purchase is recorded.', recvNow: 'Arrived now', recvBefore: 'Received before', expNote: 'Items not recorded as bought yet are counted at the approved quantity.', status: 'Status', noneBought: 'Nothing of this order was bought.',
      why: { OUT: 'Not available', LATE: 'Supplier is late', PRICE: 'Price higher than expected', DIFFERENT: 'What is available does not match', OTHER: 'Another reason' },
      logNone: 'No changes yet.', from: 'from', to: 'to',
      kinds: { PRICE: 'Item price', PRICE_CANCELLED: 'Planned price cancelled', NAME: 'Item name', SECTION: 'Item section', UNIT: 'Item unit', PACK: 'Item pack', SUPPLIER: 'Item supplier', SHOWN: 'Item shown', HIDDEN: 'Item hidden', NEW_PRODUCT: 'New item', NEW_SUPPLIER: 'New company', SUPPLIER_NAME: 'Company name', SUPPLIER_SHOWN: 'Company shown', SUPPLIER_HIDDEN: 'Company hidden', ORDER_PRICE: 'Price in an order', ORDER_QTY: 'Quantity in an order', BOUGHT: 'Order bought, total', MISSED: 'Not bought, or in part', BUY_PRICE: 'Price paid', BUY_PLACE: 'Bought from', BUY_FIXED: 'Purchase quantity corrected' },
      errors: { CLEAN_NOT_BOUGHT_YET: 'This order is not recorded as bought yet.', CLEAN_REASON_REQUIRED: 'Choose why it was not bought, or write the reason.', CLEAN_BOUGHT_TOO_MANY: 'The quantity is more than what was to be bought.', CLEAN_BOUGHT_UNDER_RECEIVED: 'The branch received more than this quantity.', CLEAN_LINE_BOUGHT: 'This item is recorded as bought. Correct it on the purchase screen.', CLEAN_UNDER_BOUGHT: 'The quantity is less than what was already bought.', CLEAN_QTY_INVALID: 'One of the quantities is not valid.', CLEAN_MONTH_INVALID: 'The month is not valid.', CLEAN_MONTH_CLOSED: 'A new order month has started. The screen was refreshed.', CLEAN_COUNT_EMPTY: 'Enter a quantity for at least one item.', CLEAN_COUNT_FIRST: 'Save the count first.', CLEAN_ORDER_LOCKED: 'This month\'s order is approved and can no longer be changed.', CLEAN_ORDER_EMPTY: 'Enter a quantity for at least one item.',
        CLEAN_ORDER_CHANGED: 'This order has changed. The screen was refreshed.', CLEAN_ORDER_NOT_FOUND: 'Order not found.', CLEAN_PRODUCT_NOT_FOUND: 'One of the items is no longer in the list. The screen was refreshed.', CLEAN_PRODUCT_EXISTS: 'This item is already in the list.', CLEAN_PRICE_REQUIRED: 'Enter the price.', CLEAN_RECEIVED_TOO_MANY: 'The received quantity is more than what was bought.', CLEAN_NO_BUDGET: 'No budget for this year yet.', CLEAN_SUPPLIER_NAME: 'Enter the company name.', CLEAN_DATE_INVALID: 'The date is not valid.', CLEAN_DATE_PAST: 'Choose today or a later date, so earlier orders keep their prices.', CLEAN_ORDER_OLD: 'The month of this order has ended. Its prices and quantities can no longer be changed.', CLEAN_PRICE_STARTED: 'This price has already started. Refresh the screen.', CLEAN_SUPPLIER_EXISTS: 'This company is already in the list.', CLEAN_SUPPLIER_NOT_FOUND: 'Company not found. Refresh the screen.' }
    }
  };
  ['ar', 'en'].forEach((l) => { Object.keys(TX[l].errors).forEach((k) => { I18N.dict[l].errors[k] = TX[l].errors[k]; }); });
  const T = (k) => (TX[I18N.lang] || TX.ar)[k] || TX.en[k] || k;
  const TM = (g, k) => ((TX[I18N.lang] || TX.ar)[g] || {})[k] || k;
  const MONTHS = {
    en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    ar: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر']
  };
  const SECTIONS = ['CLIENT', 'CLEANING', 'ACCESSORY'];
  // Accessories are ordered, bought and reported like the rest, but take nothing from the budget.
  const BUDGETED = ['CLIENT', 'CLEANING'];
  const noTotals = () => ({ CLIENT: 0, CLEANING: 0, ACCESSORY: 0 });
  const addTotals = (sum, t) => SECTIONS.forEach((s) => { sum[s] += t[s] || 0; });

  // ---------------------------------------------------------------- state and small helpers
  const fresh = () => ({ data: null, cycle: '', tab: 'board', branchId: '', mode: 'home', sec: 'CLIENT', search: '', draft: null, busy: false, year: 0, budget: null, budBranch: '', pSec: '', pSearch: '', log: null });
  const ARR = () => (I18N.lang === 'ar' ? '←' : '→');
  const isMgr = () => st.data.isGS || st.data.isBuyer || st.data.isFinance;
  let st = fresh();
  const root = () => document.getElementById('app-root');
  const $ = (id) => document.getElementById(id);
  const nm = (o) => I18N.localizedName(o);
  const nmB = (o, base) => (I18N.lang === 'ar' ? (o[base + 'Ar'] || o[base + 'En']) : (o[base + 'En'] || o[base + 'Ar'])) || '';
  const uid = () => (APP.state.session ? APP.state.session.userId : '');
  const cyc = (c) => ({ y: Number(c.slice(1, 5)), m: Number(c.slice(6, 8)) });
  const cycName = (c, lang) => `${MONTHS[lang || I18N.lang][cyc(c).m - 1]} ${cyc(c).y}`;
  const r3 = (n) => Math.round(Number(n || 0) * 1000) / 1000;
  const money = (n) => `${r3(n).toLocaleString('en-US', { maximumFractionDigits: 3 })} ${T('cur')}`;
  const clean = (v) => String(v === undefined || v === null ? '' : v).replace(/[٠-٩۰-۹]/g, (d) => String(d.charCodeAt(0) % 16)).replace(/[٫,،]/g, '.').replace(/[^\d.]/g, '');
  const num = (v) => { const n = Number(clean(v)); return isFinite(n) ? Math.round(n * 1000) / 1000 : 0; };
  const byId = (id) => st.data.products.find((p) => p.productId === id) || { productId: id, nameAr: id, nameEn: id, unit: 'EA', pack: '', price: 0, section: 'CLEANING', supplier: '' };
  const branch = () => st.data.branches.find((b) => b.branchId === st.branchId) || null;
  const isSplit = (p) => st.data.splitUnits.includes(p.unit);
  const stepOf = (p) => (p.unit === 'KG' ? 5 : (isSplit(p) ? 0.5 : 1));
  const unitText = (p) => `${esc(TM('units', p.unit))}${p.pack ? ` <span dir="ltr">(${esc(p.pack)})</span>` : ''}`;
  // What purchasing recorded for a line: quantity, value, and what is still missing of the approved quantity.
  const r2 = (n) => Math.round(Number(n || 0) * 100) / 100;
  const okOf = (it) => (it.approved === null || it.approved === undefined ? it.qty : it.approved);
  const gotOf = (it) => r2((it.buys || []).reduce((a, x) => a + x.q, 0));
  const spentOf = (it) => r3((it.buys || []).reduce((a, x) => a + x.q * x.p, 0));
  const leftOf = (it) => r2(okOf(it) - gotOf(it));
  const isShort = (it) => !!it.buys && leftOf(it) > 0;
  const isOpen = (it) => okOf(it) > 0 && (!it.buys || (leftOf(it) > 0 && !(it.miss && it.miss.shut)));
  const whyText = (m) => (!m || !m.r ? T('missNone') : m.r === 'OTHER' ? m.n : `${TM('why', m.r)}${m.n ? `${I18N.lang === 'ar' ? '، ' : ', '}${m.n}` : ''}`);
  /** Orders purchasing can record here: sent from the app, approved, and not from the time before items were recorded one by one. */
  const canRecord = (o) => !!o && !!o.createdByUserId && (o.status === 'Approved' || o.status === 'Received') && (!o.boughtAt || o.byLine);
  const toReceive = (o) => !!o && o.status === 'Approved' && (o.byLine ? o.items.some((it) => it.buys && gotOf(it) > (it.received || 0)) : !!o.boughtAt);
  const lineQty = (it) => (it.received !== null && it.received !== undefined ? it.received : it.buys ? gotOf(it) : (it.approved !== null && it.approved !== undefined ? it.approved : it.qty));
  const locked = (b) => !!b.order && (b.order.status === 'Approved' || b.order.status === 'Received');
  const isNow = () => st.data.cycle === st.data.currentCycle;
  const empty = (txt) => (txt === I18N.t('loading') ? window.FLARE_LOOK.skel('list') : `<div class="card" style="text-align:center;color:var(--text-muted);">${esc(txt)}</div>`); // v91: grey shapes while loading
  const badge = (s) => `<span class="badge ${{ Pending: 'badge-under-review', Approved: 'badge-in-progress', Bought: 'badge-owner-approval', Returned: 'prio-urgent', Received: 'badge-completed' }[s] || ''}">${esc(TM('st', s))}</span>`;
  // v74: approved, purchasing has finished every line (bought, or closed with a reason), and something is waiting to be received.
  const stOf = (o) => (o && o.status === 'Approved' && !!o.boughtAt && (o.byLine ? !o.items.some(isOpen) : true) && toReceive(o) ? 'Bought' : o.status);
  const footer = (okId, okText, cls) => `<div style="display:flex;gap:8px;margin-top:14px;"><button id="${okId}" class="btn ${cls || 'btn-primary'}" style="flex:1;" type="button" data-busy>${esc(okText)}</button><button id="cl-x" class="btn btn-outline" type="button">${esc(T('cancel'))}</button></div>`;
  const wireClose = () => { const x = $('cl-x'); if (x) x.onclick = APP.closeModal; };

  // What is being typed stays on this phone until it is saved, so closing the app loses nothing.
  const draftKey = (mode) => `clean_${mode}_${uid()}_${st.data.cycle}_${st.branchId}`;
  const keepDraft = () => API.cacheSet(draftKey(st.mode), st.draft);
  const dropDraft = (mode) => { try { localStorage.removeItem('flare_cache_' + draftKey(mode)); } catch (e) { /* ignore */ } };

  async function run(action, payload, okMsg) {
    if (st.busy) return null;
    st.busy = true;
    document.querySelectorAll('[data-busy]').forEach((b) => { b.disabled = true; });
    try {
      const res = await API.call(action, payload);
      if (okMsg) APP.showToast(okMsg, 4000);
      return res || {};
    } catch (e) {
      APP.showToast(I18N.formatError(e.message), 5000);
      if (['CLEAN_ORDER_CHANGED', 'CLEAN_ORDER_LOCKED', 'CLEAN_MONTH_CLOSED', 'CLEAN_PRODUCT_NOT_FOUND', 'FORBIDDEN_BRANCH'].includes(e.message)) { APP.closeModal(); if (e.message === 'CLEAN_MONTH_CLOSED') st.cycle = ''; st.mode = 'home'; load(); }
      return null;
    } finally {
      st.busy = false;
      document.querySelectorAll('[data-busy]').forEach((b) => { b.disabled = false; });
    }
  }

  async function fetchData() {
    const who = uid();
    const want = st.cycle;
    const data = await API.call('cleaningGet', want ? { cycle: want } : {});
    if (who !== uid() || want !== st.cycle) return;
    st.data = data;
    if (data.cycle === data.currentCycle) API.cacheSet('clean_' + who, data);
    if (!isMgr() && !branch()) st.branchId = data.branches.length ? data.branches[0].branchId : '';
    if (data.isGS && st.branchId && !branch()) st.branchId = '';
    APP.state.cleaningActionCount = data.actionCount || 0;
    APP.renderChrome();
  }

  async function load() {
    if (!APP.state.session) return;
    if (!st.data) {
      st.data = API.cacheGet('clean_' + uid());
      if (st.data && !isMgr() && st.data.branches.length) st.branchId = st.data.branches[0].branchId;
    }
    render();
    try { await fetchData(); } catch (e) {
      if (e.message === 'UNAUTHORIZED' || e.message === 'SESSION_EXPIRED') { APP.state.session = null; APP.render(); }
      APP.showToast(I18N.formatError(e.message));
    }
    // Never redraw under someone who is typing quantities.
    if (st.mode === 'home') render();
    if (st.data && st.data.isGS && st.tab === 'budget' && !st.branchId) loadBudget();
    if (st.data && isMgr() && st.tab === 'log' && !st.branchId) loadLog();
  }

  // ---------------------------------------------------------------- screen
  function render() {
    if (APP.state.route !== 'cleaning') return;
    const d = st.data;
    if (!d) { root().innerHTML = window.FLARE_LOOK.skel('tabs'); return; } // v91
    const inBranch = !!st.branchId && !!branch();
    const shared = [['products', T('productsTab')], ['suppliers', T('suppliersTab')], ['log', T('logTab')]];
    if (d.isBuyer && ['board', 'budget', 'report'].includes(st.tab)) st.tab = 'buy';
    if (d.isFinance && st.tab !== 'report') st.tab = 'buy';
    const tabs = !isMgr() || inBranch || st.mode !== 'home' ? [] : d.isFinance ? [['buy', T('finTab')], ['report', T('reportTab')]] : (d.isGS ? [['board', T('board')], ['buy', T('buy')], ['budget', T('budgetTab')], ['report', T('reportTab')]] : [['buy', T('buy')]]).concat(shared);
    root().innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;gap:8px;">
        <h2 class="page-title">${esc(T('title'))}</h2>
        ${st.mode === 'home' && !(d.isGS && inBranch) ? `<button id="cl-refresh" class="btn btn-outline btn-sm" type="button">${esc(T('refresh'))}</button>` : `<button id="cl-back" class="btn btn-outline btn-sm" type="button">${esc(T('back'))}</button>`}
      </div>
      ${tabs.length ? `<div class="tabs">${tabs.map(([k, l]) => `<button class="tab-btn ${st.tab === k ? 'active' : ''}" data-cl-tab="${k}">${esc(l)}</button>`).join('')}</div>` : ''}
      <div id="cl-body"></div>`;
    if ($('cl-refresh')) $('cl-refresh').onclick = load;
    // Back returns to the same spot in the page it came from (v57), not to the top.
    if ($('cl-back')) $('cl-back').onclick = () => { let y = 0; if (st.mode !== 'home') { st.mode = 'home'; y = st.modeBackY || 0; } else { st.branchId = ''; y = st.listBackY || 0; } st.search = ''; render(); window.scrollTo(0, y); };
    root().querySelectorAll('[data-cl-tab]').forEach((b) => { b.onclick = () => { st.tab = b.dataset.clTab; render(); if (st.tab === 'budget') loadBudget(); if (st.tab === 'log') loadLog(); }; });
    if (isMgr() && !inBranch) {
      if (st.mode === 'bought') renderRecord();
      else if (st.tab === 'buy') renderBuy();
      else if (st.tab === 'suppliers') renderSuppliers();
      else if (st.tab === 'log') renderLog();
      else if (st.tab === 'report') renderReport();
      else if (st.tab === 'budget') renderBudget();
      else if (st.tab === 'products') renderProducts();
      else renderBoard();
      return;
    }
    if (!inBranch) { $('cl-body').innerHTML = empty(T('noBranch')); return; }
    if (st.mode === 'count') renderCount();
    else if (st.mode === 'order') renderOrder();
    else if (st.mode === 'review') renderReview();
    else renderBranch();
  }

  /** The budget of both sections together; null when none was set. What one section leaves pays for the other. */
  const budOf = (g) => ((g.CLIENT === null || g.CLIENT === undefined) && (g.CLEANING === null || g.CLEANING === undefined) ? null : r3((g.CLIENT || 0) + (g.CLEANING || 0)));
  const overOf = (totals, budget) => { const g = budOf(budget); return g === null ? 0 : Math.max(0, r3((totals.CLIENT || 0) + (totals.CLEANING || 0) - g)); };
  /** One bar: what was spent against a budget. The caller says whether it is an alert. */
  function budgetBar(cls, name, spent, budget, alert, note) {
    const has = budget !== null && budget !== undefined;
    const pct = has && budget > 0 ? Math.min(100, Math.round((spent / budget) * 100)) : (spent > 0 && has ? 100 : 0);
    return `<div class="cl-bud ${cls} ${alert ? 'is-over' : ''}"><div class="cl-bud-top"><strong>${esc(name)}</strong><span>${esc(money(spent))}${has ? ` / ${esc(money(budget))}` : ''}</span></div>
      <div class="bar-track"><div class="bar-fill" style="width:${pct}%;background:${alert ? 'var(--danger)' : 'var(--success)'};"></div></div>
      <div class="cl-bud-note">${esc(note)}</div></div>`;
  }
  /** The alert goes by both sections together. A section over its own budget is only information. */
  function bars(totals, budget) {
    const g = budOf(budget);
    const over = overOf(totals, budget);
    const all = r3((totals.CLIENT || 0) + (totals.CLEANING || 0));
    const secs = BUDGETED.map((s) => {
      const t = totals[s] || 0;
      const b = budget[s];
      const none = b === null || b === undefined;
      const more = none ? 0 : r3(t - b);
      return budgetBar('cl-bud-sec', TM('sec', s), t, b, false, none ? T('noBudget') : more > 0 ? `${T(over ? 'secOver' : 'secCovered')}: ${money(more)}` : `${T('left')}: ${money(b - t)}`);
    }).join('');
    return `<div class="cl-buds">${g === null ? '' : budgetBar('cl-bud-all', T('both'), all, g, over > 0, over ? `⚠️ ${T('over')}: ${money(over)}` : `${T('left')}: ${money(g - all)}`)}${secs}${totals.ACCESSORY ? budgetBar('cl-bud-sec cl-bud-acc', TM('sec', 'ACCESSORY'), totals.ACCESSORY, null, false, T('outBudget')) : ''}</div>`;
  }

  // ---- the budget beside what was really bought: { bud, in, acc, wait }. Accessories are in the total, never in the budget.
  const ready = (o) => !!o && (o.status === 'Approved' || o.status === 'Received');
  function spentIn(b) {
    const o = b.order;
    const s = { bud: budOf(b.budget), in: 0, acc: 0, wait: 0 };
    if (!ready(o)) return s;
    // From the purchase sheet, or from before items were recorded one by one: the whole order was bought.
    if (!o.createdByUserId || (o.boughtAt && !o.byLine)) { s.in = r3((o.totals.CLIENT || 0) + (o.totals.CLEANING || 0)); s.acc = r3(o.totals.ACCESSORY || 0); return s; }
    o.items.forEach((it) => {
      const k = it.section === 'ACCESSORY' ? 'acc' : 'in';
      if (it.buys) s[k] = r3(s[k] + spentOf(it));
      if (isOpen(it)) s.wait = r3(s.wait + leftOf(it) * it.price);
    });
    return s;
  }
  const addSpent = (list) => list.reduce((a, s) => ({ bud: s.bud === null ? a.bud : r3((a.bud || 0) + s.bud), in: r3(a.in + s.in), acc: r3(a.acc + s.acc), wait: r3(a.wait + s.wait) }), { bud: null, in: 0, acc: 0, wait: 0 });
  function spentBox(name, s, cls) {
    const over = s.bud === null ? 0 : Math.max(0, r3(s.in - s.bud));
    const pct = s.bud ? Math.min(100, Math.round((s.in / s.bud) * 100)) : 0;
    const row = (k, v, c) => `<div class="cl-sp-row ${c || ''}"><span>${esc(T(k))}</span><strong>${esc(v)}</strong></div>`;
    return `<div class="cl-sp ${cls || ''} ${over ? 'is-over' : ''}">${name ? `<div class="cl-sp-name">${esc(name)}</div>` : ''}
      ${row('spBudget', s.bud === null ? T('noBudget') : money(s.bud))}${row('spIn', money(s.in))}${s.bud === null ? '' : `<div class="bar-track"><div class="bar-fill" style="width:${pct}%;background:${over ? 'var(--danger)' : 'var(--success)'};"></div></div>${over ? row('spOver', `⚠️ ${money(over)}`, 'cl-sp-over') : row('spLeft', money(s.bud - s.in), 'cl-sp-left')}`}
      ${row('spAcc', money(s.acc))}${row('spAll', money(s.in + s.acc), 'cl-sp-all')}${s.wait ? `<div class="muted-sm">${esc(T('spWait'))}: ${esc(money(s.wait))}</div>` : ''}</div>`;
  }
  /** For purchasing and the GS manager: all branches together, then each branch with an approved order. */
  function spentCard(d) {
    const list = d.branches.filter((b) => budOf(b.budget) !== null || ready(b.order));
    if (!list.length) return '';
    const on = list.filter((b) => ready(b.order));
    const off = list.filter((b) => !ready(b.order));
    return `<div class="card" id="cl-spent"><h3 class="card-title">${esc(T('spTitle'))} · ${esc(cycName(d.cycle))}</h3>${on.map((b) => spentBox(nm(b), spentIn(b))).join('')}${list.length > 1 ? spentBox(T('allBranches'), addSpent(list.map(spentIn)), 'cl-sp-sum') : ''}
      ${off.length ? `<details class="rep-more" style="margin:8px 0 0;"><summary><span>${esc(T('spRest'))}</span><span class="rep-more-n">${off.length}</span></summary><div class="rep-more-body">${off.map((b) => `<div class="list-row"><span>${esc(nm(b))}</span><span class="st-nw">${esc(money(budOf(b.budget)))}</span></div>`).join('')}</div></details>` : ''}</div>`;
  }
  // What was changed on the order after the supervisor sent it: a line at zero was cancelled.
  const isChg = (it) => it.approved !== null && it.approved !== undefined && it.approved !== it.qty;
  const isOff = (it) => isChg(it) && it.approved === 0;
  function editsNote(o) {
    const off = o.items.filter(isOff).length;
    const chg = o.items.filter(isChg).length - off;
    if (!off && !chg) return '';
    return `<div class="alert alert-info cl-edits" style="margin:8px 0 0;">${esc(T('orderChg'))} ${chg ? `${esc(T('chgItems'))}: <strong>${chg}</strong>` : ''}${chg && off ? ' · ' : ''}${off ? `${esc(T('offItems'))}: <strong>${off}</strong>` : ''}</div>`;
  }
  /** What was not bought, or only in part, and why. */
  function missNote(o) {
    const list = o.items.filter(isShort);
    if (!list.length) return '';
    return `<div class="alert alert-warning cl-miss" style="margin:8px 0 0;"><strong>${esc(T('missT'))}: ${list.length}</strong>${list.map((it) => `<div>${esc(nm(byId(it.productId)))}: ${leftOf(it)} ${esc(TM('units', byId(it.productId).unit))} · ${esc(whyText(it.miss))} · ${esc(T(it.miss && it.miss.shut ? 'missShut' : 'missOpen'))}</div>`).join('')}</div>`;
  }
  // For the manager: what the branch counted, beside what it ordered. An item added after the count has no number yet.
  const stockOf = (count, id) => (count.items[id] === undefined ? `${esc(T('have'))}: ${esc(T('notCounted'))}` : `${esc(T('have'))} <strong>${r3(count.items[id])}</strong>`);
  /** Counted items with stock that are not in the order. */
  function stockOnly(o, count) {
    const inOrder = {};
    o.items.forEach((it) => { inOrder[it.productId] = true; });
    const list = st.data.products.filter((p) => !inOrder[p.productId] && Number(count.items[p.productId]) > 0);
    if (!list.length) return '';
    return `<details class="rep-more" id="cl-stock" style="margin:8px 0 0;" open><summary><span>${esc(T('stockOnly'))}</span><span class="rep-more-n">${list.length} ${esc(T('items'))}</span></summary><div class="rep-more-body">${SECTIONS.map((s) => {
      const rows = list.filter((p) => p.section === s);
      return rows.length ? `<div class="rep-section" style="margin:10px 0;"><h4>${esc(TM('sec', s))}</h4>${rows.map((p) => `<div class="list-row"><span>${esc(nm(p))}</span><span class="st-nw"><strong>${r3(count.items[p.productId])}</strong> ${esc(TM('units', p.unit))}</span></div>`).join('')}</div>` : '';
    }).join('')}</div></details>`;
  }
  function orderLines(o, count) {
    const shown = o.items.slice();
    return SECTIONS.map((s) => {
      const rows = shown.filter((it) => it.section === s);
      if (!rows.length) return '';
      return `<div class="rep-section" style="margin:10px 0;"><h4>${esc(TM('sec', s))}</h4>${rows.map((it) => {
        const p = byId(it.productId);
        const extra = [];
        if (count) extra.push(stockOf(count, it.productId));
        if (isChg(it)) extra.push(`<span class="cl-chg">${esc(T('asked'))} ${it.qty}</span>`);
        else if (count) extra.push(`${esc(T('asked'))} <strong>${it.qty}</strong>`);
        if (it.buys) {
          if (it.buys.length && (isShort(it) || it.received !== null)) extra.push(`${esc(T('gotOf'))} <strong>${gotOf(it)}</strong> ${esc(T('of'))} ${okOf(it)}`);
          it.buys.forEach((x) => { if (x.s) extra.push(`${it.buys.length > 1 ? `${x.q} ` : ''}${esc(T('boughtFrom'))} ${esc(x.s)}`); if (x.p !== it.price) extra.push(`<span class="cl-chg">${esc(T('price'))} ${x.p} · ${esc(T('was'))} ${it.price}</span>`); });
          if (isShort(it)) extra.push(`<span class="cl-chg">${esc(T('recNone'))} ${leftOf(it)}: ${esc(whyText(it.miss))}</span>`, esc(T(it.miss && it.miss.shut ? 'missShut' : 'missOpen')));
        } else if (o.byLine && okOf(it)) extra.push(esc(T('notRec')));
        if (!it.buys && it.received !== null && it.received !== it.approved) extra.push(`${esc(T('approvedQty'))} ${it.approved}`);
        if (it.okQty !== null && it.okQty !== undefined && it.okQty !== it.approved) extra.push(`<span class="cl-chg">${esc(T('qty'))}: ${esc(T('was'))} ${it.okQty}</span>`);
        if (it.okPrice !== null && it.okPrice !== undefined && it.okPrice !== it.price) extra.push(`<span class="cl-chg">${esc(T('price'))}: ${esc(T('was'))} ${it.okPrice}</span>`);
        const q = lineQty(it);
        const off = isOff(it);
        return `<div class="list-row"><span>${off ? `<s>${esc(nm(p))}</s> <span class="badge prio-urgent">${esc(T('itemOff'))}</span>` : esc(nm(p))}${extra.length ? `<div class="muted-sm">${extra.join(' · ')}</div>` : ''}</span><span class="st-nw"><strong>${q}</strong> ${esc(TM('units', p.unit))} · ${esc(money(it.buys ? spentOf(it) : q * it.price))}</span></div>`;
      }).join('')}</div>`;
    }).join('');
  }

  const dayText = (d) => `\u2066${d.split('-').reverse().join('/')}\u2069`;
  /** Orders for a month are sent from the 25th before it to the 24th. */
  const windowOf = (c) => { const p = cyc(c); const two = (n) => String(n).padStart(2, '0'); const b = p.m === 1 ? { y: p.y - 1, m: 12 } : { y: p.y, m: p.m - 1 }; return { a: `${b.y}-${two(b.m)}-25`, z: `${p.y}-${two(p.m)}-24` }; };
  const pricesIn = (c) => { const w = windowOf(c); return (st.data.prices || []).filter((x) => x.day >= w.a && x.day <= w.z); };
  /** "Price changed from 26/12/2026: 6 to 6.5" for the open month, and a price that has not started yet. */
  function priceNote(id) {
    const now = pricesIn(st.data.cycle).filter((x) => x.productId === id && !x.planned).slice(-1);
    const next = (st.data.prices || []).filter((x) => x.productId === id && x.planned).slice(0, 1);
    return now.concat(next).map((x) => `<div class="cl-chg cl-day">${esc(T(x.planned ? 'willChange' : 'changedTo'))} ${dayText(x.day)}: ${x.from} ${ARR()} ${x.to}</div>`).join('');
  }
  const sumOf = (t) => r3(t.CLIENT + t.CLEANING + (t.ACCESSORY || 0));
  const boughtText = (o) => `${T('boughtBy')}: ${nmB(o, 'boughtBy')} · ${APP.formatDateShort(o.boughtAt)}`;
  function orderCard(o, budget, counted) {
    const sheet = !o.createdByUserId;
    const count = sheet ? null : counted;
    return `<div class="st-order"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center;"><strong>${esc(T('orderFor'))} ${esc(cycName(o.cycle))}</strong>${badge(stOf(o))}</div>
      <div class="muted-sm">${sheet ? esc(T('fromSheet')) : `${esc(o.orderId)} · ${esc(T('by'))} ${esc(nmB(o, 'createdByName'))} · ${esc(APP.formatDateShort(o.createdAt))}`}</div>
      ${budget ? bars(o.totals, budget) : `<div class="muted-sm">${SECTIONS.filter((s) => s !== 'ACCESSORY' || o.totals[s]).map((s) => `${esc(TM('sec', s))}: ${esc(money(o.totals[s]))}`).join(' · ')}</div>`}
      ${o.changedFrom ? `<div class="alert alert-warning" style="margin:8px 0 0;">${esc(T(o.items.some((it) => (it.okQty !== null && it.okQty !== undefined) || (it.okPrice !== null && it.okPrice !== undefined)) ? 'buyChanged' : 'buyDiff'))}<div><strong>${esc(T('wasTotal'))} ${esc(money(sumOf(o.changedFrom)))} ${esc(T('nowTotal'))} ${esc(money(sumOf(o.totals)))}</strong></div></div>` : ''}
      ${editsNote(o)}${missNote(o)}
      ${o.note ? `<div class="muted-sm">📝 ${esc(o.note)}</div>` : ''}
      ${o.decisionNote ? `<div class="alert ${o.status === 'Returned' ? 'alert-warning' : 'alert-info'}" style="margin:8px 0 0;">${esc(o.decisionNote)}</div>` : ''}
      <details class="rep-more" style="margin:8px 0 0;" ${budget ? 'open' : ''}><summary><span>${esc(T('order'))}</span><span class="rep-more-n">${o.items.length} ${esc(T('items'))}</span></summary><div class="rep-more-body">${count ? `<div class="muted-sm">${esc(T('stockBy'))} ${esc(APP.formatDateShort(count.updatedAt))}</div>` : ''}${orderLines(o, count)}</div></details>
      ${count ? stockOnly(o, count) : ''}
      ${o.boughtAt ? `<div class="muted-sm" style="margin-top:6px;">${esc(boughtText(o))}</div>` : ''}
      ${!sheet && o.receivedAt ? `<div class="muted-sm" style="margin-top:6px;">${esc(T('receivedBy'))}: ${esc(nmB(o, 'receivedBy'))} · ${esc(APP.formatDateShort(o.receivedAt))}</div>` : ''}</div>`;
  }

  // ---------------------------------------------------------------- one branch: count, order, history
  function renderBranch() {
    const d = st.data;
    const b = branch();
    const o = b.order;
    const canWork = isNow() && !locked(b);
    const hist = d.isGS ? [] : d.history.filter((h) => h.branchId === b.branchId);
    $('cl-body').innerHTML = `
      ${!d.isGS && d.branches.length > 1 ? `<div class="st-chips">${d.branches.map((x) => `<button type="button" class="pill-option ${x.branchId === b.branchId ? 'selected' : ''}" data-cl-b="${esc(x.branchId)}">${esc(nm(x))}</button>`).join('')}</div>` : ''}
      <div class="muted-sm" style="margin-bottom:10px;font-size:14px;"><strong>${esc(nm(b))}</strong> · ${esc(T('orderFor'))} ${esc(cycName(d.cycle))}</div>
      <div class="card"><h3 class="card-title">${esc(T('stepCount'))}</h3>
        ${b.count ? `<div class="muted-sm">✅ ${esc(T('countDone'))} · ${esc(nmB(b.count, 'byName'))} · ${esc(APP.formatDateShort(b.count.updatedAt))}</div>` : `<div class="muted-sm">${esc(T('countNone'))}</div>`}
        ${canWork ? `<button id="cl-count" class="btn ${b.count ? 'btn-outline' : 'btn-primary btn-big-cta'} btn-block" style="margin-top:10px;" type="button">${esc(T(b.count ? 'countEdit' : 'countStart'))}</button>` : ''}</div>
      <div class="card"><h3 class="card-title">${esc(T('stepOrder'))}</h3>
        ${d.isGS && ready(o) ? spentBox(T('spTitle'), spentIn(b)) : ''}
        ${o ? orderCard(o, b.budget, d.isGS ? b.count : null) : (b.count ? bars({}, b.budget) : `${bars({}, b.budget)}<div class="muted-sm">🔒 ${esc(T('orderAfter'))}</div>`)}
        ${canWork && b.count && !(d.isGS && o && o.status === 'Pending') ? `<button id="cl-order" class="btn ${o && o.status === 'Pending' ? 'btn-outline' : 'btn-primary btn-big-cta'} btn-block" style="margin-top:10px;" type="button">${esc(T(o ? 'orderEdit' : 'orderStart'))}</button>` : ''}
        ${d.isGS && o && o.status === 'Pending' ? `<button id="cl-review" class="btn btn-success btn-block btn-big-cta" style="margin-top:10px;" type="button">${esc(T('approve'))}</button><button id="cl-edit" class="btn btn-outline btn-block" style="margin-top:8px;" type="button">✏️ ${esc(T('editItems'))}</button><button id="cl-return" class="btn btn-outline btn-block" style="margin-top:8px;" type="button">${esc(T('ret'))}</button>` : ''}
        ${d.isGS && o && o.changedFrom ? `<button id="cl-seen" class="btn btn-primary btn-block" style="margin-top:10px;" type="button" data-busy>${esc(T('seenChange'))}</button>` : ''}
      ${o && o.status === 'Approved' ? `${toReceive(o) ? `<button id="cl-receive" class="btn btn-success btn-block" style="margin-top:10px;" type="button">${esc(T('receive'))}</button>` : `<div class="muted-sm" id="cl-waitbuy" style="margin-top:10px;">🔒 ${esc(T(o.byLine && !o.items.some(isOpen) && !o.receivedAt ? 'noneBought' : 'waitBuy'))}</div>`}${d.isGS ? `<button id="cl-review" class="btn btn-outline btn-block" style="margin-top:8px;" type="button">✏️ ${esc(T('editItems'))}</button>` : ''}` : ''}</div>
      ${hist.length ? `<div class="card"><h3 class="card-title">${esc(T('history'))}</h3>${hist.map((h) => `${orderCard(h, null)}${toReceive(h) ? `<button class="btn btn-success btn-block" style="margin-top:8px;" type="button" data-cl-late="${esc(h.orderId)}">${esc(T('receive'))} · ${esc(cycName(h.cycle))}</button>` : ''}`).join('')}</div>` : ''}`;
    root().querySelectorAll('[data-cl-b]').forEach((x) => { x.onclick = () => { st.branchId = x.dataset.clB; render(); }; });
    const on = (id, fn) => { if ($(id)) $(id).onclick = fn; };
    on('cl-count', () => openMode('count'));
    on('cl-order', () => openMode('order'));
    on('cl-review', () => openMode('review'));
    on('cl-edit', () => openMode('review'));
    on('cl-return', () => APP.openReasonModal(T('ret'), true, async (note) => { const r = await run('cleaningDecide', { orderId: o.orderId, decision: 'return', seen: o.updatedAt, note }, T('done')); APP.closeModal(); if (r) load(); }));
    on('cl-receive', () => openReceive(o));
    // Something of an earlier month that was bought late.
    root().querySelectorAll('[data-cl-late]').forEach((x) => { x.onclick = () => openReceive(hist.find((h) => h.orderId === x.dataset.clLate)); });
    on('cl-seen', async () => { if (await run('cleaningSeen', { orderId: o.orderId, seen: o.updatedAt }, T('done'))) load(); });
  }

  function openMode(mode) {
    const b = branch();
    st.modeBackY = window.pageYOffset || 0;
    st.mode = mode;
    st.search = '';
    st.sec = 'CLIENT';
    if (mode === 'review') {
      st.draft = { items: {}, prices: {}, back: {} };
      b.order.items.forEach((it) => { st.draft.items[it.productId] = it.approved === null ? it.qty : it.approved; st.draft.prices[it.productId] = it.price; if (it.approved) st.draft.back[it.productId] = it.approved; });
      st.sec = SECTIONS.find((s) => b.order.items.some((it) => it.section === s)) || 'CLIENT';
    } else {
      st.draft = API.cacheGet(draftKey(mode));
      if (!st.draft || !st.draft.items) {
        st.draft = { items: {}, note: '' };
        if (mode === 'count' && b.count) Object.keys(b.count.items).forEach((k) => { st.draft.items[k] = b.count.items[k]; });
        if (mode === 'order' && b.order) { b.order.items.forEach((it) => { st.draft.items[it.productId] = it.qty; }); st.draft.note = b.order.note; }
      }
    }
    render();
    window.scrollTo(0, 0);
  }

  const secTabs = (count) => `<div class="tabs">${SECTIONS.map((s) => `<button type="button" class="tab-btn ${st.sec === s ? 'active' : ''}" data-cl-sec="${s}">${esc(TM('sec', s))}${count ? ` <span class="cl-n" data-cl-n="${s}"></span>` : ''}</button>`).join('')}</div>
      <input id="cl-search" class="form-control" type="search" placeholder="${esc(T('search'))}" value="${esc(st.search)}" style="margin-bottom:6px;" />`;
  function wireSecTabs(redraw) {
    root().querySelectorAll('[data-cl-sec]').forEach((b) => { b.onclick = () => { st.sec = b.dataset.clSec; root().querySelectorAll('[data-cl-sec]').forEach((x) => x.classList.toggle('active', x === b)); redraw(); }; });
    $('cl-search').oninput = (e) => { st.search = e.target.value; redraw(); };
  }
  /** Items of the open section; while searching, all sections. */
  function visible(list) {
    const words = st.search.toLowerCase().split(/\s+/).filter(Boolean);
    return list.filter((p) => (words.length ? words.every((w) => `${p.nameAr} ${p.nameEn}`.toLowerCase().includes(w)) : p.section === st.sec));
  }

  function renderCount() {
    const all = st.data.products.filter((p) => p.isActive);
    $('cl-body').innerHTML = `<div class="alert alert-info">${esc(T('countHint'))}</div>${secTabs(true)}<div class="card" id="cl-list" style="padding-top:4px;"></div>
      <div class="st-cartbar"><button id="cl-save" class="btn btn-primary btn-block btn-big-cta" type="button" data-busy>${esc(T('countSave'))}</button></div>`;
    const filled = (p) => clean(st.draft.items[p.productId]) !== '';
    const counts = () => SECTIONS.forEach((s) => { const l = all.filter((p) => p.section === s); root().querySelector(`[data-cl-n="${s}"]`).textContent = `${l.filter(filled).length}/${l.length}`; });
    const draw = () => {
      const list = visible(all);
      $('cl-list').innerHTML = list.length ? list.map((p) => `<div class="st-line"><label class="st-line-main" for="cn-${p.productId}"><strong>${esc(nm(p))}</strong><div class="muted-sm">${unitText(p)}</div></label>
        <input id="cn-${p.productId}" class="form-control cl-qty" inputmode="decimal" autocomplete="off" value="${esc(st.draft.items[p.productId] === undefined ? '' : st.draft.items[p.productId])}" data-cn="${p.productId}" /></div>`).join('') : `<div class="muted-sm" style="padding:10px 0;">${esc(T('noItems'))}</div>`;
      $('cl-list').querySelectorAll('[data-cn]').forEach((i) => {
        i.oninput = () => { st.draft.items[i.dataset.cn] = i.value; keepDraft(); counts(); };
        i.onchange = () => { i.value = clean(i.value); st.draft.items[i.dataset.cn] = i.value; keepDraft(); };
        i.onfocus = () => i.select();
      });
      counts();
    };
    wireSecTabs(draw);
    draw();
    $('cl-save').onclick = () => {
      const n = all.filter(filled).length;
      if (!n) { APP.showToast(T('nothing')); return; }
      APP.openModal(`<h3 class="card-title">${esc(T('countConfirm'))}</h3><div class="list-row"><span>${esc(T('countFilled'))}</span><strong>${n}</strong></div>${all.length - n ? `<div class="list-row"><span>${esc(T('countBlank'))}</span><strong>${all.length - n}</strong></div>` : ''}${footer('cl-ok', T('countSave'))}`);
      wireClose();
      $('cl-ok').onclick = async () => {
        const items = {};
        all.forEach((p) => { if (filled(p)) items[p.productId] = clean(st.draft.items[p.productId]); });
        const r = await run('cleaningSaveCount', { cycle: st.data.cycle, branchId: st.branchId, items }, T('countSaved'));
        if (!r) return;
        dropDraft('count');
        APP.closeModal();
        st.mode = 'home';
        load();
      };
    };
  }

  const totalsOf = (items, priceOf) => {
    const t = noTotals();
    Object.keys(items).forEach((id) => { const x = priceOf(id); if (x) t[x.section] += x.fixed !== null && x.fixed !== undefined ? x.fixed : num(items[id]) * x.price; });
    SECTIONS.forEach((s) => { t[s] = r3(t[s]); });
    return t;
  };

  /** Rows with a quantity stepper, stock and last month's use. Used by the order and by the approval. */
  function drawQtyRows(list, b, priceOf, onChange, askedOf, priceEdit, keptOf) {
    const el = $('cl-list');
    const u = b.used || {};
    el.innerHTML = list.length ? list.map((p) => {
      const id = p.productId;
      const x = u[id];
      const have = b.count && b.count.items[id] !== undefined ? b.count.items[id] : null;
      const facts = [];
      if (have !== null) facts.push(`${esc(T('have'))}: <strong>${have}</strong>`);
      if (x && x.used !== null && x.used >= 0) facts.push(`${esc(T('used'))}: <strong>${x.used}</strong>`);
      if (askedOf) facts.push(`${esc(T('asked'))}: <strong>${askedOf(id)}</strong>`);
      const mine = keptOf && keptOf(id);
      if (mine && isChg(mine)) facts.push(`<span class="cl-chg">${esc(T('nowQty'))}: ${mine.approved || esc(T('itemOff'))}</span>`);
      const q = num(st.draft.items[id]);
      const pr = priceOf(id);
      if (pr.bought) facts.push(`${esc(T('gotOf'))}: <strong>${pr.min}</strong>`);
      return `<div class="st-line ${priceEdit && !q ? 'cl-off' : ''}" data-row="${id}"><div class="st-line-main"><strong>${esc(nm(p))}</strong>${priceEdit ? ` <span class="badge prio-urgent cl-off-tag">${esc(T('itemOff'))}</span>` : ''}<div class="muted-sm">${unitText(p)}${priceEdit ? '' : ` · ${esc(money(priceOf(id).price))}`}</div>${facts.length ? `<div class="muted-sm">${facts.join(' · ')}</div>` : ''}${priceNote(id)}${x && x.used !== null && x.used < 0 ? `<div class="muted-sm" style="color:var(--danger);">${esc(T('recheck'))}</div>` : ''}${priceEdit ? `<label class="cl-pr">${esc(T('price'))} <input id="op-${id}" class="form-control" inputmode="decimal" autocomplete="off" dir="ltr" value="${esc(st.draft.prices[id])}" ${pr.bought ? 'disabled' : ''} data-op="${id}" /> ${esc(T('cur'))}</label>` : ''}</div>
        <div class="cl-order-qty"><div class="st-step"><button type="button" class="btn btn-outline btn-sm" data-dec="${id}" aria-label="-">−</button><input id="oq-${id}" class="form-control" inputmode="decimal" autocomplete="off" aria-label="${esc(nm(p))}" value="${q || ''}" placeholder="0" data-oq="${id}" /><button type="button" class="btn btn-outline btn-sm" data-inc="${id}" aria-label="+">+</button></div><div class="cl-line-total" data-lt="${id}">${pr.bought ? esc(money(pr.fixed)) : q ? esc(money(q * pr.price)) : ''}</div>${priceEdit && !pr.min ? `<button type="button" class="btn btn-outline btn-sm btn-block cl-x" data-x="${id}">${esc(T(q ? 'cancelItem' : 'restoreItem'))}</button>` : ''}</div></div>`;
    }).join('') : `<div class="muted-sm" style="padding:10px 0;">${esc(T('noItems'))}</div>`;
    const set = (id, v) => {
      const p = byId(id);
      let q = Math.max(0, Math.min(10000, v));
      if (!isSplit(p) && q % 1) { q = Math.ceil(q); APP.showToast(T('whole')); }
      q = Math.round(q * 100) / 100;
      const min = priceOf(id).min || 0;
      if (q < min) { q = min; APP.showToast(I18N.formatError('CLEAN_UNDER_BOUGHT')); }
      st.draft.items[id] = q;
      $('oq-' + id).value = q || '';
      live(id);
    };
    const live = (id) => { const q = num(st.draft.items[id]); const pr = priceOf(id); el.querySelector(`[data-lt="${id}"]`).textContent = pr.bought ? money(pr.fixed) : q ? money(q * pr.price) : ''; if (priceEdit) { el.querySelector(`[data-row="${id}"]`).classList.toggle('cl-off', !q); const x = el.querySelector(`[data-x="${id}"]`); if (x) x.textContent = T(q ? 'cancelItem' : 'restoreItem'); if (q) st.draft.back[id] = q; } onChange(); };
    el.querySelectorAll('[data-oq]').forEach((i) => {
      i.oninput = () => { st.draft.items[i.dataset.oq] = num(i.value); live(i.dataset.oq); };
      i.onchange = () => set(i.dataset.oq, num(i.value));
      i.onfocus = () => i.select();
    });
    el.querySelectorAll('[data-op]').forEach((i) => { i.oninput = () => { st.draft.prices[i.dataset.op] = num(i.value); live(i.dataset.op); }; i.onchange = () => { i.value = clean(i.value); }; i.onfocus = () => i.select(); });
    // Cancel puts the item at zero and keeps it on the screen; the same button brings the last quantity back.
    el.querySelectorAll('[data-x]').forEach((x) => { x.onclick = () => { const id = x.dataset.x; set(id, num(st.draft.items[id]) ? 0 : st.draft.back[id] || askedOf(id)); }; });
    el.querySelectorAll('[data-dec]').forEach((x) => { x.onclick = () => set(x.dataset.dec, num(st.draft.items[x.dataset.dec]) - stepOf(byId(x.dataset.dec))); });
    el.querySelectorAll('[data-inc]').forEach((x) => { x.onclick = () => set(x.dataset.inc, num(st.draft.items[x.dataset.inc]) + stepOf(byId(x.dataset.inc))); });
  }

  function renderOrder() {
    const b = branch();
    const all = st.data.products.filter((p) => p.isActive);
    const active = {};
    all.forEach((p) => { active[p.productId] = p; });
    // An item hidden since the draft was written can no longer be ordered.
    Object.keys(st.draft.items).forEach((id) => { if (!active[id]) delete st.draft.items[id]; });
    const priceOf = (id) => active[id];
    const chosen = () => all.filter((p) => num(st.draft.items[p.productId]) > 0);
    // Lines the manager changed keep his quantity and price while the asked quantity stays the same (the server does this too).
    const his = {};
    if (!st.data.isGS && b.order && b.order.status === 'Pending') b.order.items.forEach((it) => { if (it.approved !== null) his[it.productId] = it; });
    const keptOf = (id) => (his[id] && num(st.draft.items[id]) === his[id].qty ? his[id] : null);
    const sumNow = () => { const eff = {}; Object.keys(st.draft.items).forEach((id) => { const k = keptOf(id); eff[id] = k ? k.approved : st.draft.items[id]; }); return totalsOf(eff, (id) => { const k = keptOf(id); return k ? { section: k.section, price: k.price } : priceOf(id); }); };
    $('cl-body').innerHTML = `<div id="cl-bars" class="cl-sticky"></div>${b.usedFromPurchases ? `<div class="muted-sm" style="margin:0 0 8px;">${esc(T('usedNote'))}</div>` : ''}${secTabs(true)}<div class="card" id="cl-list" style="padding-top:4px;"></div>
      <div class="form-group"><label class="form-label" for="cl-note">${esc(T('note'))}</label><textarea id="cl-note" class="form-control" maxlength="500">${esc(st.draft.note || '')}</textarea></div>
      <div class="st-cartbar"><button id="cl-send" class="btn btn-primary btn-block btn-big-cta" type="button" data-busy></button></div>`;
    const sync = () => {
      const list = chosen();
      $('cl-bars').innerHTML = bars(sumNow(), b.budget);
      SECTIONS.forEach((s) => { const n = list.filter((p) => p.section === s).length; root().querySelector(`[data-cl-n="${s}"]`).textContent = n ? `(${n})` : ''; });
      $('cl-send').textContent = `${T('orderReview')}${list.length ? ` (${list.length} ${T('items')})` : ''}`;
      keepDraft();
    };
    const draw = () => { drawQtyRows(visible(all), b, priceOf, sync, null, false, (id) => his[id]); sync(); };
    wireSecTabs(draw);
    draw();
    $('cl-note').oninput = (e) => { st.draft.note = e.target.value; keepDraft(); };
    $('cl-send').onclick = () => {
      const list = chosen();
      if (!list.length) { APP.showToast(T('nothing')); return; }
      const totals = sumNow();
      const over = overOf(totals, b.budget) > 0;
      APP.openModal(`<h3 class="card-title">${esc(T('orderFor'))} ${esc(cycName(st.data.cycle))} · ${esc(nm(b))}</h3>${bars(totals, b.budget)}${over ? `<div class="alert alert-warning">${esc(T('overNote'))}</div>` : ''}
        <div class="st-scroll">${list.map((p) => { const q = num(st.draft.items[p.productId]); return `<div class="list-row"><span>${esc(nm(p))}</span><span class="st-nw"><strong>${q}</strong> ${esc(TM('units', p.unit))} · ${esc(money(q * p.price))}</span></div>`; }).join('')}</div>${footer('cl-ok', T('orderSend'))}`);
      wireClose();
      $('cl-ok').onclick = async () => {
        const items = {};
        list.forEach((p) => { items[p.productId] = num(st.draft.items[p.productId]); });
        const r = await run('cleaningSendOrder', { cycle: st.data.cycle, branchId: st.branchId, items, note: st.draft.note || '' });
        if (!r) return;
        APP.showToast(`${T(r.status === 'Approved' ? 'orderSentOk' : 'orderSent')} ${r.orderId}`, 4000);
        dropDraft('order');
        APP.closeModal();
        st.mode = 'home';
        load();
      };
    };
  }

  // GS manager: the quantities of an order, before or after approval.
  function renderReview() {
    const b = branch();
    const o = b.order;
    if (!o) { st.mode = 'home'; render(); return; }
    const line = {};
    o.items.forEach((it) => { line[it.productId] = it; });
    // What was bought keeps its real cost. Only the quantity can still go up, or down to what was bought.
    const priceOf = (id) => ({ section: line[id].section, price: num(st.draft.prices[id]), fixed: line[id].buys ? spentOf(line[id]) : null, min: line[id].buys ? gotOf(line[id]) : 0, bought: !!line[id].buys });
    const all = o.items.map((it) => Object.assign({}, byId(it.productId), { section: it.section }));
    $('cl-body').innerHTML = `<div class="muted-sm" style="margin-bottom:6px;font-size:14px;"><strong>${esc(nm(b))}</strong> · ${esc(o.orderId)} · ${esc(nmB(o, 'createdByName'))}</div><div id="cl-bars" class="cl-sticky"></div>${b.usedFromPurchases ? `<div class="muted-sm" style="margin:0 0 8px;">${esc(T('usedNote'))}</div>` : ''}<div class="muted-sm" style="margin:0 0 8px;">${esc(T('priceOrderHint'))}</div>${secTabs(true)}
      <div class="card" id="cl-list" style="padding-top:4px;"></div>${o.note ? `<div class="alert alert-info">📝 ${esc(o.note)}</div>` : ''}
      <div class="st-cartbar ${o.status === 'Pending' ? 'cl-two' : ''}"><button id="cl-ok2" class="btn btn-success btn-block btn-big-cta" type="button" data-busy>${esc(T(o.status === 'Pending' ? 'approve' : 'saveApproved'))}</button>${o.status === 'Pending' ? `<button id="cl-save" class="btn btn-outline btn-block" type="button" data-busy>${esc(T('saveOnly'))}</button>` : ''}</div>`;
    const sync = () => {
      $('cl-bars').innerHTML = bars(totalsOf(st.draft.items, priceOf), b.budget);
      SECTIONS.forEach((s) => { root().querySelector(`[data-cl-n="${s}"]`).textContent = `(${all.filter((p) => p.section === s).length})`; });
    };
    const draw = () => { drawQtyRows(visible(all), b, priceOf, sync, (id) => line[id].qty, true); sync(); };
    wireSecTabs(draw);
    draw();
    const send = async (decision) => {
      const approved = {};
      const prices = {};
      all.forEach((p) => { const id = p.productId; approved[id] = num(st.draft.items[id]); if (num(st.draft.prices[id]) !== line[id].price) prices[id] = num(st.draft.prices[id]); });
      const r = await run('cleaningDecide', { orderId: o.orderId, decision, seen: o.updatedAt, approved, prices }, T(decision === 'save' ? 'saved' : 'done'));
      if (!r) return;
      st.mode = 'home';
      load();
    };
    $('cl-ok2').onclick = () => send('approve');
    if ($('cl-save')) $('cl-save').onclick = () => send('save');
  }

  /** What arrived of what was bought. When part arrived before, only the rest is asked. */
  function openReceive(o) {
    const top = (it) => (o.byLine ? gotOf(it) : it.approved);
    const lines = o.items.filter((it) => (o.byLine ? !!it.buys : true) && top(it) > (it.received || 0));
    APP.openModal(`<h3 class="card-title">${esc(T('receive'))} · ${esc(o.orderId)}</h3><div class="alert alert-info" style="font-size:13px;">${esc(T('receiveHint'))}</div>
      <div class="st-scroll">${lines.map((it) => { const p = byId(it.productId); return `<div class="st-line"><label class="st-line-main" for="rc-${it.productId}"><strong>${esc(nm(p))}</strong><div class="muted-sm">${esc(T(o.byLine ? 'gotOf' : 'approvedQty'))}: ${top(it)} ${esc(TM('units', p.unit))}${it.received ? ` · ${esc(T('recvBefore'))}: ${it.received}` : ''}</div></label><input id="rc-${it.productId}" class="form-control cl-qty" inputmode="decimal" aria-label="${esc(T('recvNow'))}" value="${r2(top(it) - (it.received || 0))}" /></div>`; }).join('')}</div>${footer('cl-ok', T('receive'), 'btn-success')}`);
    wireClose();
    $('cl-ok').onclick = async () => {
      const received = {};
      let bad = false;
      o.items.forEach((it) => { if (it.received !== null && it.received !== undefined) received[it.productId] = it.received; });
      lines.forEach((it) => { const q = r2(num($('rc-' + it.productId).value) + (it.received || 0)); if (q > top(it)) bad = true; received[it.productId] = q; });
      if (bad) { APP.showToast(I18N.formatError('CLEAN_RECEIVED_TOO_MANY'), 5000); return; }
      const r = await run('cleaningReceive', { orderId: o.orderId, seen: o.updatedAt, received }, T('done'));
      if (!r) return;
      APP.closeModal();
      load();
    };
  }

  // ---------------------------------------------------------------- GS manager: follow-up
  const monthPicker = () => `<div class="form-group"><label class="form-label" for="cl-cycle">${esc(T('orderFor'))}</label><select id="cl-cycle" class="form-control">${st.data.cycles.map((c) => `<option value="${c}" ${c === st.data.cycle ? 'selected' : ''}>${esc(cycName(c))}</option>`).join('')}</select></div>`;
  function wireMonth() { $('cl-cycle').onchange = async (e) => { st.cycle = e.target.value === st.data.currentCycle ? '' : e.target.value; await load(); }; }

  /** "Total bought 350 · From the budget 300 · Accessories, outside the budget 50" */
  function boardLine(b) {
    const s = spentIn(b);
    if (!s.in && !s.acc) return '';
    return `<div class="cl-sp-line"><strong>${esc(T('spAll'))}: ${esc(money(s.in + s.acc))}</strong>${s.acc ? ` · ${esc(T('spFrom'))} ${esc(money(s.in))} · ${esc(T('spAcc'))} ${esc(money(s.acc))}` : ''}</div>`;
  }
  function renderBoard() {
    const d = st.data;
    // A branch without a budget, a count or an order has nothing to follow (the kitchen, for now).
    const list = d.branches.filter((b) => b.budget.CLIENT !== null || b.budget.CLEANING !== null || b.count || b.order);
    const rank = (b) => (b.order && (b.order.status === 'Pending' || b.order.changedFrom) ? 0 : 1);
    const sum = { t: noTotals(), b: { CLIENT: null, CLEANING: null } };
    list.forEach((b) => { if (b.order && b.order.status !== 'Returned') addTotals(sum.t, b.order.totals); BUDGETED.forEach((s) => { if (b.budget[s] !== null) sum.b[s] = (sum.b[s] || 0) + b.budget[s]; }); });
    $('cl-body').innerHTML = `${monthPicker()}<div class="card"><h3 class="card-title">${esc(T('allBranches'))}</h3>${bars(sum.t, sum.b)}</div>
      ${list.slice().sort((a, b) => rank(a) - rank(b)).map((b) => `<button type="button" class="card cl-branch" data-cl-open="${esc(b.branchId)}"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center;"><strong>${esc(nm(b))}</strong>${b.order ? badge(stOf(b.order)) : `<span class="muted-sm">${esc(T('order'))}: ${esc(T('notSent'))}</span>`}</div>
        <div class="muted-sm">${esc(T('count'))}: ${b.count ? `✅ ${esc(APP.formatDateShort(b.count.updatedAt))}` : esc(T('no'))}</div>${b.order && b.order.changedFrom ? `<div class="cl-chg" style="font-size:12.5px;">⚠️ ${esc(T('changedTag'))}: ${esc(money(sumOf(b.order.changedFrom)))} ${ARR()} ${esc(money(sumOf(b.order.totals)))}</div>` : ''}${b.order && b.order.items.some(isShort) ? `<div class="cl-chg" style="font-size:12.5px;">${esc(T('missT'))}: ${b.order.items.filter(isShort).length}</div>` : ''}${boardLine(b)}${bars(b.order ? b.order.totals : {}, b.budget)}</button>`).join('')}`;
    wireMonth();
    root().querySelectorAll('[data-cl-open]').forEach((x) => { x.onclick = () => { st.listBackY = window.pageYOffset || 0; st.branchId = x.dataset.clOpen; st.mode = 'home'; render(); window.scrollTo(0, 0); }; });
  }

  // ---------------------------------------------------------------- GS manager: one purchase list per supplier
  function purchase(d) {
    const by = {};
    const brs = [];
    d.branches.forEach((b) => {
      if (!b.order || (b.order.status !== 'Approved' && b.order.status !== 'Received')) return;
      brs.push(b);
      const put = (sup, it, price, q) => {
        if (!by[sup]) by[sup] = {};
        const key = it.productId + '|' + price + '|' + it.section;
        if (!by[sup][key]) by[sup][key] = { p: byId(it.productId), section: it.section, price, qty: 0, value: 0, branches: {}, orders: [], was: {}, wasPrice: null, done: 0 };
        const row = by[sup][key];
        row.qty = r3(row.qty + q);
        row.value = r3(row.value + q * price);
        row.branches[b.branchId] = r3((row.branches[b.branchId] || 0) + q);
        return row;
      };
      b.order.items.forEach((it) => {
        if (it.buys) {
          // Recorded: every purchase stands under the place it was bought from, at the price that was paid.
          it.buys.forEach((x) => { put(x.s || it.supplier || '—', it, x.p, x.q).done += 1; });
          if (d.isFinance && it.okQty !== null && it.okQty !== undefined) {
            const f = it.buys[0];
            const row = put((f && f.s) || it.supplier || '—', it, f ? f.p : it.price, 0);
            if (it.okQty !== gotOf(it)) row.was[b.branchId] = it.okQty;
            if (it.okPrice !== row.price) row.wasPrice = it.okPrice;
          }
          return;
        }
        const q = it.approved === null ? it.qty : it.approved;
        // A line purchasing set to zero stays in the list, so it can be brought back.
        const cut = it.okQty !== null && it.okQty !== undefined;
        if (!q && !cut) return;
        const row = put(it.supplier || '—', it, it.price, q);
        if (cut && it.okQty !== q) row.was[b.branchId] = it.okQty;
        if (it.okPrice !== null && it.okPrice !== undefined && it.okPrice !== it.price) row.wasPrice = it.okPrice;
        if (b.order.status === 'Approved') row.orders.push({ orderId: b.order.orderId, seen: b.order.updatedAt, branch: b, qty: q });
      });
    });
    const suppliers = Object.keys(by).sort().map((s) => {
      const rows = Object.keys(by[s]).map((k) => by[s][k]).sort((a, b) => (a.p.sortOrder || 0) - (b.p.sortOrder || 0));
      return { supplier: s, rows, total: r3(rows.reduce((a, r) => a + r.value, 0)) };
    });
    return { suppliers, branches: brs, total: r3(suppliers.reduce((a, s) => a + s.total, 0)) };
  }

  /** Items that were recorded and are short of the approved quantity. */
  const missing = (d) => {
    const out = [];
    d.branches.forEach((b) => { if (b.order && b.order.byLine) b.order.items.filter(isShort).forEach((it) => out.push({ b, it, p: byId(it.productId) })); });
    return out;
  };
  function missCard(d) {
    const list = missing(d);
    if (!list.length) return '';
    return `<div class="card" id="cl-missing"><h3 class="card-title">${esc(T('missT'))}: ${list.length}</h3>${list.map((x) => `<div class="list-row"><span><strong>${esc(nm(x.p))}</strong><div class="muted-sm">${esc(nm(x.b))} · ${esc(whyText(x.it.miss))} · ${esc(T(x.it.miss && x.it.miss.shut ? 'missShut' : 'missOpen'))}</div></span><span class="st-nw"><strong>${leftOf(x.it)}</strong> ${esc(T('of'))} ${okOf(x.it)} ${esc(TM('units', x.p.unit))}</span></div>`).join('')}</div>`;
  }

  /** How far the purchase of each order was recorded. Finance sees an order only after something of it was bought. */
  function markCard(list) {
    const own = list.branches.filter((b) => b.order.createdByUserId);
    if (!own.length) return '';
    const text = (o) => {
      if (o.boughtAt && !o.byLine) return `✅ ${esc(boughtText(o))}`;
      const all = o.items.filter((it) => okOf(it) > 0);
      const done = all.filter((it) => it.buys).length;
      const later = all.filter((it) => it.buys && isOpen(it)).length;
      if (!done) return esc(T('notBought'));
      return `${done === all.length && !later ? '✅ ' : ''}${done === all.length ? esc(T('recAllDone')) : `${done} ${esc(T('of'))} ${all.length} ${esc(T('recCount'))}`}${later ? ` · ${esc(T('remains'))}: ${later}` : ''}`;
    };
    const can = own.filter((b) => canRecord(b.order));
    return `<div class="card" id="cl-marks"><h3 class="card-title">${esc(T('recTitle'))}</h3>${own.map((b) => `<div class="list-row"><span><strong>${esc(nm(b))}</strong><div class="muted-sm">${text(b.order)}</div></span><span class="st-nw">${esc(money(sumOf(b.order.totals)))}</span></div>`).join('')}
      ${can.length ? `<button id="cl-mark" class="btn ${can.some((b) => b.order.items.some(isOpen)) ? 'btn-primary btn-big-cta' : 'btn-outline'} btn-block" style="margin-top:10px;" type="button">${esc(T('recTitle'))}</button>` : ''}</div>`;
  }

  // ---------------------------------------------------------------- purchasing: what was bought, what was not, and why
  const WHY = ['OUT', 'LATE', 'PRICE', 'DIFFERENT', 'OTHER'];
  function openRecord() {
    st.modeBackY = window.pageYOffset || 0;
    st.mode = 'bought';
    st.branchId = '';
    st.recB = '';
    st.search = '';
    st.draft = API.cacheGet(draftKey('bought'));
    if (!st.draft || !st.draft.rec) st.draft = { rec: {} };
    render();
    window.scrollTo(0, 0);
  }
  /** What is still to be recorded or bought, one row for an item over the branches, under the company it comes from. */
  function recordRows() {
    const by = {};
    st.data.branches.forEach((b) => {
      if (!canRecord(b.order) || (st.recB && b.branchId !== st.recB)) return;
      b.order.items.filter(isOpen).forEach((it) => {
        const key = `${st.recB}|${it.productId}|${it.price}`;
        if (!by[key]) by[key] = { key, p: byId(it.productId), section: it.section, price: it.price, supplier: it.supplier || '', lines: [], left: 0 };
        by[key].lines.push({ b, o: b.order, it, left: leftOf(it) });
        by[key].left = r2(by[key].left + leftOf(it));
      });
    });
    return Object.keys(by).map((k) => by[k]).sort((a, b) => (a.p.sortOrder || 0) - (b.p.sortOrder || 0));
  }
  /** The companies to choose from, with the ones written for the first time in this draft. */
  const supNames = (more) => {
    const l = (st.data.suppliers || []).filter((s) => s.isActive).map((s) => s.name);
    const rec = (st.draft && st.draft.rec) || {};
    const typed = [];
    Object.keys(rec).forEach((k) => [rec[k], rec[k].two || {}].forEach((x) => { if (x.place === '+') typed.push(String(x.other || '').trim()); }));
    more.concat(typed).forEach((n) => { if (n && n !== '+' && !l.some((y) => y.toLowerCase() === n.toLowerCase())) l.push(n); });
    return l;
  };
  /** Where a purchase came from and its price. x: { price, place, other }; w names the purchase the fields belong to. */
  const placeFields = (id, x, row, w) => {
    const cur = x.place === undefined ? row.supplier : x.place;
    const names = supNames([row.usual || row.supplier, cur]);
    return `<div class="st-two cl-from"><div class="form-group"><label class="form-label" for="${id}-pl">${esc(T('recPlace'))}</label><select id="${id}-pl" class="form-control" data-w="${w}" data-f="place">${cur ? '' : `<option value="">${esc(T('recPick'))}</option>`}${names.map((n) => `<option value="${esc(n)}" ${String(cur).toLowerCase() === n.toLowerCase() ? 'selected' : ''}>${esc(n)}</option>`).join('')}<option value="+" ${cur === '+' ? 'selected' : ''}>${esc(T('recElse'))}</option></select></div>
      <div class="form-group"><label class="form-label" for="${id}-pr">${esc(T('recPrice'))} (${esc(T('cur'))})</label><input id="${id}-pr" class="form-control" inputmode="decimal" dir="ltr" data-w="${w}" data-f="price" value="${esc(x.price === undefined ? row.price : x.price)}" /></div></div>
      ${cur === '+' ? `<div class="form-group"><label class="form-label" for="${id}-el">${esc(T('recElseName'))}</label><input id="${id}-el" class="form-control" maxlength="60" data-w="${w}" data-f="other" value="${esc(x.other || '')}" /></div>` : ''}`;
  };
  const whyFields = (id, x) => `<div class="form-group"><label class="form-label" for="${id}-wh">${esc(T('recReason'))}</label><select id="${id}-wh" class="form-control" data-f="reason"><option value="">${esc(T('pickReason'))}</option>${WHY.map((k) => `<option value="${k}" ${x.reason === k ? 'selected' : ''}>${esc(TM('why', k))}</option>`).join('')}</select></div>
      <div class="form-group"><label class="form-label" for="${id}-nt">${esc(T('recNote'))}</label><input id="${id}-nt" class="form-control" maxlength="200" data-f="note" value="${esc(x.note || '')}" /></div>
      <div class="cl-two" style="margin-bottom:8px;">${[['', 'recLater'], ['1', 'recShut']].map(([v, k]) => `<button type="button" class="pill-option ${(x.close ? '1' : '') === v ? 'selected' : ''}" data-close="${v}">${esc(T(k))}</button>`).join('')}</div>`;
  const placeOf = (x, row) => (x.place === undefined ? row.supplier : x.place === '+' ? String(x.other || '').trim() : x.place);
  const priceIn = (x, row) => (x.price === undefined ? row.price : num(x.price));
  /** The other supplier of a row starts with none chosen. */
  const twoRow = (row) => ({ price: row.price, supplier: '', usual: row.supplier });
  const buyError = (x, row, p) => (!priceIn(x, row) ? `${I18N.formatError('CLEAN_PRICE_REQUIRED')} ${nm(p)}` : !placeOf(x, row) ? `${T('recNeedPlace')} ${nm(p)}` : '');
  const whyError = (x, p) => (!x.reason || (x.reason === 'OTHER' && !String(x.note || '').trim()) ? `${T('recNeedReason')}: ${nm(p)}` : '');
  const gotIn = (x, l) => (x.how === 'all' ? l.left : x.how === 'part' ? num((x.got || {})[l.o.orderId]) : 0);
  const twoIn = (x, l) => (x.two && (x.how === 'all' || x.how === 'part') ? num((x.two.got || {})[l.o.orderId]) : 0);
  const sumIn = (x, r, f) => r2(r.lines.reduce((a, l) => a + f(x, l), 0));

  function liveBox(brs, list, rec) {
    const s = addSpent(brs.map(spentIn));
    let now = 0;
    list.forEach((r) => {
      const x = rec[r.key];
      r.lines.forEach((l) => {
        const q = Math.min(gotIn(x, l), l.left);
        const q2 = Math.min(twoIn(x, l), q);
        const v = (q - q2) * priceIn(x, r) + (q2 ? q2 * priceIn(x.two, twoRow(r)) : 0);
        now += v;
        s[l.it.section === 'ACCESSORY' ? 'acc' : 'in'] += v;
      });
    });
    const over = s.bud === null ? 0 : r3(s.in - s.bud);
    return `<div class="cl-bud ${over > 0 ? 'is-over' : ''}"><div class="cl-bud-top"><strong>${esc(T('spFrom'))}: ${esc(money(s.in))}</strong>${s.bud === null ? '' : `<span>${esc(T('spOf'))} ${esc(money(s.bud))}</span>`}</div>
      ${s.bud === null ? '' : `<div class="bar-track"><div class="bar-fill" style="width:${s.bud ? Math.min(100, Math.round((s.in / s.bud) * 100)) : 0}%;background:${over > 0 ? 'var(--danger)' : 'var(--success)'};"></div></div>`}
      <div class="cl-bud-note">${s.bud === null ? '' : over > 0 ? `⚠️ ${esc(T('spOver'))}: ${esc(money(over))}` : `${esc(T('left'))}: ${esc(money(-over))}`}${s.acc ? `${s.bud === null ? '' : ' · '}${esc(T('spAcc'))}: ${esc(money(s.acc))}` : ''}</div>
      <div class="cl-live-all"><strong>${esc(T('spAll'))}: ${esc(money(s.in + s.acc))}</strong>${now ? `<span class="muted-sm">${esc(T('spNow'))}</span>` : ''}</div></div>`;
  }
  function renderRecord() {
    const d = st.data;
    const brs = d.branches.filter((b) => canRecord(b.order));
    if (!brs.length) { st.mode = 'home'; render(); return; }
    const rows = recordRows();
    const rec = st.draft.rec;
    const sups = [];
    rows.forEach((r) => { let g = sups.find((s) => s.name === r.supplier); if (!g) { g = { name: r.supplier, rows: [] }; sups.push(g); } g.rows.push(r); });
    sups.sort((a, b) => (a.name < b.name ? -1 : 1));
    const chosen = () => rows.filter((r) => rec[r.key] && rec[r.key].how);
    const done = [];
    brs.filter((b) => !st.recB || b.branchId === st.recB).forEach((b) => b.order.items.filter((it) => it.buys).forEach((it) => done.push({ b, it })));
    $('cl-body').innerHTML = `<div class="muted-sm" style="margin-bottom:8px;font-size:14px;"><strong>${esc(T('recTitle'))}</strong> · ${esc(cycName(d.cycle))}</div><div class="alert alert-info">${esc(T('recHint'))} ${esc(T('recOnce'))}</div>
      ${brs.length > 1 ? `<div class="st-chips">${[['', T('allBranches')]].concat(brs.map((b) => [b.branchId, nm(b)])).map(([k, l]) => `<button type="button" class="pill-option ${st.recB === k ? 'selected' : ''}" data-rb="${esc(k)}">${esc(l)}</button>`).join('')}</div>` : ''}
      <div id="cl-live" class="cl-sticky"></div>
      ${rows.length ? sups.map((g, i) => `<div class="card" data-sup="${i}"><h3 class="card-title">${esc(g.name || T('noSupplier'))}</h3><button type="button" class="btn btn-outline btn-sm btn-block" data-supall="${i}">✅ ${esc(T('recSup'))}</button>${g.rows.map((r) => `<div class="cl-rec" data-rec="${rows.indexOf(r)}"></div>`).join('')}</div>`).join('') : empty(T('recNothing'))}
      ${done.length ? `<details class="rep-more" id="cl-recdone"><summary><span>${esc(T('recDone'))}</span><span class="rep-more-n">${done.length} ${esc(T('items'))}</span></summary><div class="rep-more-body">${done.map((x, i) => { const it = x.it; const p = byId(it.productId); return `<div class="list-row"><span><strong>${esc(nm(p))}</strong><div class="muted-sm">${esc(nm(x.b))} · ${gotOf(it)} ${esc(T('of'))} ${okOf(it)} ${esc(TM('units', p.unit))}${it.buys.map((y) => ` · ${it.buys.length > 1 ? `${y.q} ` : ''}${esc(T('boughtFrom'))} ${esc(y.s)} (${y.p})`).join('')}</div>${isShort(it) ? `<div class="cl-chg">${esc(whyText(it.miss))} · ${esc(T(it.miss && it.miss.shut ? 'missShut' : 'missOpen'))}</div>` : ''}</span><button type="button" class="btn btn-outline btn-sm" data-fix="${i}">${esc(T('recFix'))}</button></div>`; }).join('')}</div></details>` : ''}
      ${rows.length ? `<div class="st-cartbar"><button id="cl-save" class="btn btn-primary btn-block btn-big-cta" type="button" data-busy></button></div>` : ''}`;
    // The budget as it stands with what is chosen on this screen, saved or not.
    const live = () => { if ($('cl-live')) $('cl-live').innerHTML = liveBox(brs.filter((b) => !st.recB || b.branchId === st.recB), chosen(), rec); };
    const keep = () => { keepDraft(); live(); };
    const sync = () => { live(); if ($('cl-save')) $('cl-save').textContent = `${T('recSave')}${chosen().length ? ` (${chosen().length} ${T('items')})` : ''}`; keepDraft(); };
    const qtyLine = (id, label, l, u, f, got) => `<div class="st-line"><label class="st-line-main" for="${id}">${esc(label)}${brs.length > 1 ? ` · ${esc(nm(l.b))}` : ''}<div class="muted-sm">${esc(T('of'))} ${l.left} ${u}</div></label><input id="${id}" class="form-control cl-qty" inputmode="decimal" autocomplete="off" data-${f}="${esc(l.o.orderId)}" value="${esc((got || {})[l.o.orderId] || '')}" /></div>`;
    const draw = (i) => {
      const r = rows[i];
      const x = rec[r.key] || {};
      const el = root().querySelector(`[data-rec="${i}"]`);
      const id = `rx${i}`;
      const u = esc(TM('units', r.p.unit));
      const part = x.how === 'part';
      const old = r.lines.filter((l) => l.it.miss);
      el.innerHTML = `<div class="cl-rec-top"><div><strong>${esc(nm(r.p))}</strong><div class="muted-sm">${unitText(r.p)} · ${esc(money(r.price))}${r.lines.length > 1 ? `<br>${r.lines.map((l) => `${esc(nm(l.b))} <strong>${l.left}</strong>`).join(' · ')}` : (st.recB || brs.length === 1 ? '' : `<br>${esc(nm(r.lines[0].b))}`)}</div>${old.length ? `<div class="cl-chg">${esc(T('remains'))}: ${esc(whyText(old[0].it.miss))}</div>` : ''}</div><span class="st-nw"><strong>${r.left}</strong> ${u}</span></div>
        ${x.how === 'none' ? '' : placeFields(id, x, r, 1)}
        <div class="cl-three">${[['all', 'recAll'], ['part', 'recPart'], ['none', 'recNone']].map(([k, l]) => `<button type="button" class="pill-option ${x.how === k ? 'selected' : ''}" data-how="${k}" aria-pressed="${x.how === k}">${esc(T(l))}</button>`).join('')}</div>
        ${x.how ? `<div class="cl-rec-more">${part ? r.lines.map((l) => qtyLine(`${id}-${l.o.orderId}`, T('recQty'), l, u, 'got', x.got)).join('') : ''}
          ${x.how === 'none' ? '' : x.two ? `<div class="cl-two-from"><strong>${esc(T('recTwoT'))}</strong><div class="muted-sm">${esc(T('recTwoHint'))}</div>${r.lines.map((l) => qtyLine(`${id}-t-${l.o.orderId}`, T('recTwoQty'), l, u, 'got2', x.two.got)).join('')}${placeFields(`${id}t`, x.two, twoRow(r), 2)}<button type="button" class="cl-link cl-more" data-two="0">${esc(T('recTwoOff'))}</button></div>` : `<button type="button" class="cl-link cl-more" data-two="1">${esc(T('recTwo'))}</button>`}
          ${part || x.how === 'none' ? whyFields(id, x) : ''}</div>` : ''}`;
      const cur = () => { if (!rec[r.key]) rec[r.key] = {}; return rec[r.key]; };
      el.querySelectorAll('[data-how]').forEach((b) => { b.onclick = () => { const c = cur(); c.how = c.how === b.dataset.how ? '' : b.dataset.how; if (!c.reason && old.length && old[0].it.miss.r) { c.reason = old[0].it.miss.r; c.note = old[0].it.miss.n; } draw(i); sync(); }; });
      el.querySelectorAll('[data-got],[data-got2]').forEach((f) => { f.oninput = () => { const c = f.dataset.got2 ? cur().two : cur(); c.got = c.got || {}; c.got[f.dataset.got2 || f.dataset.got] = f.value; keep(); }; f.onfocus = () => f.select(); });
      el.querySelectorAll('[data-f]').forEach((f) => { const put = () => { (f.dataset.w === '2' ? cur().two : cur())[f.dataset.f] = f.dataset.f === 'price' ? clean(f.value) : f.value; keep(); }; if (f.tagName === 'SELECT') f.onchange = () => { put(); if (f.dataset.f === 'place') draw(i); }; else f.oninput = put;
        // A name written here can be picked on the other items straight away.
        if (f.dataset.f === 'other') f.onchange = () => { put(); rows.forEach((z, n) => { if (n !== i) draw(n); }); }; });
      el.querySelectorAll('[data-close]').forEach((b) => { b.onclick = () => { cur().close = b.dataset.close === '1'; draw(i); keepDraft(); }; });
      const two = el.querySelector('[data-two]');
      if (two) two.onclick = () => { if (two.dataset.two === '1') cur().two = {}; else delete cur().two; draw(i); keep(); };
    };
    // Rows that were recorded or changed price since the draft was written are dropped.
    Object.keys(rec).forEach((k) => { if (k.split('|')[0] === st.recB && !rows.some((r) => r.key === k)) delete rec[k]; });
    rows.forEach((r, i) => draw(i));
    sync();
    root().querySelectorAll('[data-rb]').forEach((b) => { b.onclick = () => { st.recB = b.dataset.rb; renderRecord(); }; });
    root().querySelectorAll('[data-supall]').forEach((b) => { b.onclick = () => { sups[Number(b.dataset.supall)].rows.forEach((r) => { if (!rec[r.key] || !rec[r.key].how) { rec[r.key] = Object.assign(rec[r.key] || {}, { how: 'all' }); draw(rows.indexOf(r)); } }); sync(); }; });
    root().querySelectorAll('[data-fix]').forEach((b) => { b.onclick = () => openFix(done[Number(b.dataset.fix)]); });
    if ($('cl-save')) $('cl-save').onclick = () => confirmRecord(chosen());
  }

  /** The last look before saving: what was bought, what was not, and the total. */
  function confirmRecord(list) {
    if (!list.length) { APP.showToast(T('recNothing')); return; }
    const rec = st.draft.rec;
    const orders = {};
    const good = [];
    const miss = [];
    let total = 0;
    for (const r of list) {
      const x = rec[r.key];
      const got = sumIn(x, r, gotIn);
      const two = sumIn(x, r, twoIn);
      const t2 = twoRow(r);
      let err = '';
      if (r.lines.some((l) => gotIn(x, l) > l.left)) err = `${I18N.formatError('CLEAN_BOUGHT_TOO_MANY')} ${nm(r.p)}`;
      else if (x.how === 'part' && !got) err = `${T('recNeedQty')} ${nm(r.p)}`;
      else if (got && x.two && !two) err = `${T('recTwoNeed')} ${nm(r.p)}`;
      else if (two && (two >= got || r.lines.some((l) => twoIn(x, l) > gotIn(x, l)))) err = `${T('recTwoMany')} ${nm(r.p)}`;
      else err = (got ? buyError(x, r, r.p) : '') || (two ? buyError(x.two, t2, r.p) : '') || (got < r.left ? whyError(x, r.p) : '');
      if (!err && !isSplit(r.p) && r.lines.some((l) => gotIn(x, l) % 1 || twoIn(x, l) % 1)) err = `${T('whole')} ${nm(r.p)}`;
      if (err) { APP.showToast(err, 5000); const el = root().querySelector(`[data-rec="${recordRows().findIndex((z) => z.key === r.key)}"]`); if (el && el.scrollIntoView) el.scrollIntoView({ block: 'center' }); return; }
      r.lines.forEach((l) => {
        const q = gotIn(x, l);
        const o = orders[l.o.orderId] || (orders[l.o.orderId] = { orderId: l.o.orderId, seen: l.o.updatedAt, lines: {} });
        const line = { got: q };
        const q2 = twoIn(x, l);
        if (q) { line.price = priceIn(x, r); line.supplier = placeOf(x, r); }
        if (q2) line.parts = [{ q: r2(q - q2), price: line.price, supplier: line.supplier }, { q: q2, price: priceIn(x.two, t2), supplier: placeOf(x.two, t2) }].filter((y) => y.q);
        if (q < l.left) { line.reason = x.reason; line.note = x.note || ''; line.close = !!x.close; }
        o.lines[l.it.productId] = line;
      });
      if (got) {
        const deals = [{ q: r2(got - two), p: priceIn(x, r), s: placeOf(x, r) }];
        if (two) deals.push({ q: two, p: priceIn(x.two, t2), s: placeOf(x.two, t2) });
        const v = r3(deals.reduce((a, y) => a + y.q * y.p, 0));
        good.push([r, got, deals, v]);
        total = r3(total + v);
      }
      if (got < r.left) miss.push([r, r2(r.left - got), x]);
    }
    APP.openModal(`<h3 class="card-title">${esc(T('recTitle'))}</h3><div class="st-scroll">
      ${good.length ? `<div class="rep-section"><h4>${esc(T('recSum'))}: ${good.length} ${esc(T('items'))}</h4>${good.map(([r, q, deals, v]) => `<div class="list-row"><span>${esc(nm(r.p))}${deals.map((y) => `<div class="muted-sm">${deals.length > 1 ? `${y.q} ` : ''}${esc(T('boughtFrom'))} ${esc(y.s)}${y.p !== r.price ? ` · <span class="cl-chg">${esc(T('price'))} ${y.p} · ${esc(T('was'))} ${r.price}</span>` : ''}</div>`).join('')}</span><span class="st-nw"><strong>${q}</strong> ${esc(TM('units', r.p.unit))} · ${esc(money(v))}</span></div>`).join('')}</div>` : ''}
      ${miss.length ? `<div class="rep-section" id="rc-miss"><h4>${esc(T('recMissed'))}: ${miss.length} ${esc(T('items'))}</h4>${miss.map(([r, q, x]) => `<div class="list-row"><span>${esc(nm(r.p))}<div class="cl-chg">${esc(whyText({ r: x.reason, n: x.note || '' }))} · ${esc(T(x.close ? 'missShut' : 'missOpen'))}</div></span><span class="st-nw"><strong>${q}</strong> ${esc(TM('units', r.p.unit))}</span></div>`).join('')}</div>` : ''}</div>
      <div class="list-row"><span>${esc(T('total'))}</span><strong id="mk-sum">${esc(money(total))}</strong></div>${liveBox(st.data.branches.filter((b) => canRecord(b.order) && list.some((r) => r.lines.some((l) => l.b === b))), list, rec)}${footer('cl-ok', T('recSave'))}`);
    wireClose();
    $('cl-ok').onclick = async () => {
      const r = await run('cleaningBought', { orders: Object.keys(orders).map((k) => orders[k]) }, T('marked'));
      if (!r) return;
      list.forEach((x) => { delete rec[x.key]; });
      dropDraft('bought');
      APP.closeModal();
      st.mode = 'home';
      load();
    };
  }

  /** A mistake in what was recorded: the new entry replaces the old one, and the change log keeps both. */
  function openFix(d) {
    const it = d.it;
    const row = { p: byId(it.productId), price: it.price, supplier: it.supplier || '' };
    const x = { reason: it.miss ? it.miss.r : '', note: it.miss ? it.miss.n : '', close: !!(it.miss && it.miss.shut) };
    // One entry for each supplier and price.
    const deals = [];
    it.buys.forEach((y) => { const same = deals.find((z) => z.place === y.s && z.price === y.p); if (same) same.q = r2(same.q + y.q); else deals.push({ q: y.q, price: y.p, place: y.s }); });
    if (!deals.length) deals.push({ q: 0 });
    const sum = () => r2(deals.reduce((a, y) => a + num(y.q), 0));
    const fid = (i) => (i ? `fx${i}` : 'fx');
    const rowOf = (i) => (i ? twoRow(row) : row);
    const draw = () => {
      const got = sum();
      APP.openModal(`<h3 class="card-title">${esc(T('recFixTitle'))}</h3><div style="margin-bottom:8px;"><strong>${esc(nm(row.p))}</strong><div class="muted-sm">${esc(nm(d.b))} · ${unitText(row.p)}</div></div><div class="alert alert-info" style="font-size:13px;">${esc(T('recFixHint'))}</div>
        <div id="fx">${deals.map((y, i) => `<div class="${i ? 'cl-two-from' : ''}"><div class="st-line"><label class="st-line-main" for="${fid(i)}-q"><strong>${esc(T(i ? 'recTwoQty' : 'recQty'))}</strong><div class="muted-sm">${esc(T('of'))} ${okOf(it)}</div></label><input id="${fid(i)}-q" class="form-control cl-qty" inputmode="decimal" data-q="${i}" value="${esc(y.q)}" /></div>
          ${num(y.q) || i ? placeFields(fid(i), y, rowOf(i), i) : ''}${i ? `<button type="button" class="cl-link cl-more" data-off="${i}">${esc(T('recTwoOff'))}</button>` : ''}</div>`).join('')}
          ${got ? `<button type="button" class="cl-link cl-more" id="fx-add">${esc(T('recTwo'))}</button>` : ''}${got < okOf(it) ? whyFields('fx', x) : ''}</div>${footer('cl-ok', T('save'))}`);
      wireClose();
      const box = $('fx');
      box.querySelectorAll('[data-q]').forEach((f) => { f.onchange = (e) => { deals[Number(f.dataset.q)].q = clean(e.target.value) || '0'; draw(); }; });
      box.querySelectorAll('[data-f]').forEach((f) => { const put = () => { (f.dataset.w === undefined ? x : deals[Number(f.dataset.w)])[f.dataset.f] = f.dataset.f === 'price' ? clean(f.value) : f.value; }; if (f.tagName === 'SELECT') f.onchange = () => { put(); if (f.dataset.f === 'place') draw(); }; else f.oninput = put; });
      box.querySelectorAll('[data-off]').forEach((b) => { b.onclick = () => { deals.splice(Number(b.dataset.off), 1); draw(); }; });
      box.querySelectorAll('[data-close]').forEach((b) => { b.onclick = () => { x.close = b.dataset.close === '1'; draw(); }; });
      if ($('fx-add')) $('fx-add').onclick = () => { deals.push({ q: '' }); draw(); };
      $('cl-ok').onclick = async () => {
        box.querySelectorAll('[data-q]').forEach((f) => { deals[Number(f.dataset.q)].q = clean(f.value) || '0'; });
        const now = sum();
        const live = deals.map((y, i) => [y, rowOf(i)]).filter(([y]) => num(y.q));
        let err = now > okOf(it) ? I18N.formatError('CLEAN_BOUGHT_TOO_MANY') : '';
        live.forEach(([y, r]) => { err = err || buyError(y, r, row.p); });
        if (!err && now < okOf(it)) err = whyError(x, row.p);
        if (err) { APP.showToast(err, 5000); draw(); return; }
        const line = { got: now, redo: true, reason: x.reason, note: x.note, close: x.close };
        if (live.length) line.parts = live.map(([y, r]) => ({ q: num(y.q), price: priceIn(y, r), supplier: placeOf(y, r) }));
        const r = await run('cleaningBought', { orders: [{ orderId: d.b.order.orderId, seen: d.b.order.updatedAt, lines: { [it.productId]: line } }] }, T('saved'));
        if (!r) return;
        APP.closeModal();
        await fetchData().catch(() => {});
        render();
      };
    };
    draw();
  }
  /** Finance: when each order was bought, and the old total when something changed after that. */
  function boughtCard(list) {
    const was = list.branches.reduce((a, b) => a + sumOf(b.order.changedFrom || b.order.totals), 0);
    const moved = list.branches.some((b) => b.order.changedFrom);
    return `${moved ? `<div class="alert alert-warning" id="cl-moved">${esc(T('finChanged'))}<div><strong>${esc(T('wasTotal'))} ${esc(money(was))} ${esc(T('nowTotal'))} ${esc(money(list.total))}</strong></div></div>` : ''}
      <div class="card" id="cl-bought"><h3 class="card-title">${esc(T('finBought'))}: ${esc(money(list.total))}</h3>${list.branches.map((b) => `<div class="list-row"><span><strong>${esc(nm(b))}</strong><div class="muted-sm">${esc(b.order.boughtAt ? boughtText(b.order) : T('fromSheet'))}</div>${b.order.changedFrom ? `<div class="cl-chg">${esc(T('was'))} ${esc(money(sumOf(b.order.changedFrom)))}</div>` : ''}</span><span class="st-nw">${esc(money(sumOf(b.order.totals)))}</span></div>`).join('')}
      <button id="cl-excel" class="btn btn-success btn-block" style="margin-top:10px;" type="button">${esc(T('excel'))}</button></div>`;
  }

  function renderBuy() {
    const d = st.data;
    const fin = !!d.isFinance;
    const list = purchase(d);
    const waiting = d.branches.filter((b) => b.waiting || (b.order && b.order.status === 'Pending'));
    const notes = list.branches.filter((b) => b.order.note);
    const rows = [];
    $('cl-body').innerHTML = `${monthPicker()}
      ${waiting.length ? `<div class="alert alert-warning">${waiting.length} ${esc(T('buyPending'))}: ${waiting.map((b) => esc(nm(b))).join('، ')}</div>` : ''}
      ${list.suppliers.length ? `${fin ? boughtCard(list) : `${markCard(list)}${spentCard(d)}${missCard(d)}<div class="card"><div class="list-row"><span>${esc(T('total'))}</span><strong>${esc(money(list.total))}</strong></div><button id="cl-excel" class="btn btn-success btn-block" style="margin-top:10px;" type="button">${esc(T('excel'))}</button><div class="muted-sm" style="margin-top:8px;">${esc(T('tapEdit'))}${list.branches.some((b) => b.order.byLine && b.order.items.some((it) => !it.buys && okOf(it))) ? ` ${esc(T('expNote'))}` : ''}</div></div>`}
      ${notes.length ? `<div class="card"><h3 class="card-title">${esc(T('orderNotes'))}</h3>${notes.map((b) => `<div class="muted-sm">📝 <strong>${esc(nm(b))}</strong>: ${esc(b.order.note)}</div>`).join('')}</div>` : ''}
      ${list.suppliers.map((s) => `<div class="card"><h3 class="card-title">${esc(s.supplier)} · ${esc(money(s.total))}</h3><div class="table-wrap"><table class="rep-table"><thead><tr><th>${esc(T('product'))}</th><th>${esc(T('qty'))}</th><th>${esc(T('price'))}</th><th>${esc(T('value'))}</th>${list.branches.map((b) => `<th>${esc(nm(b))}</th>`).join('')}</tr></thead><tbody>
        ${s.rows.map((r) => `<tr ${fin ? '' : `data-cl-row="${rows.push(r) - 1}" style="cursor:pointer;"`}><td class="st-wide">${fin ? `<strong>${esc(nm(r.p))}</strong>` : `<button type="button" class="cl-link">${r.done ? '✅' : '✏️'} ${esc(nm(r.p))}</button>`}<div class="muted-sm">${unitText(r.p)}${r.section === 'ACCESSORY' ? ` · ${esc(TM('sec', 'ACCESSORY'))}` : ''}</div>${priceNote(r.p.productId)}</td><td class="st-nw"><strong>${r.qty}</strong> ${esc(TM('units', r.p.unit))}</td><td>${r.price}${r.wasPrice !== null ? `<div class="cl-chg">${esc(T('was'))} ${r.wasPrice}</div>` : ''}</td><td class="st-nw">${r.value}</td>${list.branches.map((b) => `<td>${r.branches[b.branchId] || (r.was[b.branchId] !== undefined ? 0 : '—')}${r.was[b.branchId] !== undefined ? `<div class="cl-chg">${esc(T('was'))} ${r.was[b.branchId]}</div>` : ''}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div>`).join('')}` : `${empty(T(fin ? 'finNone' : 'buyNone'))}${fin ? '' : spentCard(d)}`}`;
    wireMonth();
    if ($('cl-mark')) $('cl-mark').onclick = openRecord;
    if ($('cl-excel')) $('cl-excel').onclick = exportExcel;
    root().querySelectorAll('[data-cl-row]').forEach((x) => { x.onclick = () => openBuyEdit(rows[Number(x.dataset.clRow)], list.total); });
  }

  const reloadHere = async () => { APP.closeModal(); const y = window.scrollY; await load(); window.scrollTo(0, y); };

  /** One item of the purchase list: its price for all branches that wait for it, and the quantity of each branch. */
  function openBuyEdit(row, total) {
    if (!row.orders.length) { APP.showToast(T('lineClosed')); return; }
    const p = row.p;
    APP.openModal(`<h3 class="card-title">${esc(T('editLine'))}</h3><div style="margin-bottom:8px;"><strong>${esc(nm(p))}</strong><div class="muted-sm">${unitText(p)}</div></div>
      <div class="form-group"><label class="form-label" for="be-price">${esc(T('price'))} (${esc(T('cur'))})</label><input id="be-price" class="form-control" inputmode="decimal" dir="ltr" value="${row.price}" /></div>
      ${row.orders.length > 1 ? `<div class="muted-sm" style="margin-bottom:8px;">${esc(T('editLineHint'))}</div>` : ''}
      ${row.orders.map((o) => `<div class="st-line"><label class="st-line-main" for="be-${o.orderId}"><strong>${esc(nm(o.branch))}</strong></label><input id="be-${o.orderId}" class="form-control cl-qty" inputmode="decimal" data-be="${o.orderId}" value="${o.qty}" /></div>`).join('')}
      <label class="check-row" style="margin-top:10px;"><input id="be-list" type="checkbox" checked /> ${esc(T('alsoList'))}</label><div class="muted-sm" style="margin:-4px 0 8px;">${esc(T('editToday'))}</div>
      <div class="muted-sm" id="be-sum"></div>${footer('cl-ok', T('save'))}`);
    wireClose();
    const sync = () => {
      const open = row.orders.reduce((a, o) => a + o.qty, 0);
      const now = row.orders.reduce((a, o) => a + num($('be-' + o.orderId).value), 0) * num($('be-price').value);
      $('be-sum').innerHTML = `${esc(T('total'))}: ${esc(money(total))} ${ARR()} <strong>${esc(money(total - open * row.price + now))}</strong>`;
    };
    [$('be-price')].concat(row.orders.map((o) => $('be-' + o.orderId))).forEach((i) => { i.oninput = sync; i.onfocus = () => i.select(); });
    sync();
    $('cl-ok').onclick = async () => {
      const r = await run('cleaningEditBuy', { cycle: st.data.cycle, productId: p.productId, oldPrice: row.price, price: clean($('be-price').value), updateList: $('be-list').checked && num($('be-price').value) !== row.price, orders: row.orders.map((o) => ({ orderId: o.orderId, seen: o.seen, qty: clean($('be-' + o.orderId).value) })) }, T('saved'));
      if (r) reloadHere();
    };
  }

  // ---------------------------------------------------------------- GS manager: the month's report
  const changesTable = (list) => (list.length ? `<div class="table-wrap"><table class="rep-table"><thead><tr><th>${esc(T('product'))}</th><th>${esc(T('fromDay'))}</th><th>${esc(T('oldPrice'))}</th><th>${esc(T('newPrice'))}</th><th>${esc(T('by'))}</th></tr></thead><tbody>${list.map((x) => `<tr><td class="st-wide">${esc(nm(byId(x.productId)))}</td><td class="st-nw">${dayText(x.day)}${x.planned ? `<div class="muted-sm">${esc(T('planned'))}</div>` : ''}</td><td>${x.from}</td><td><strong>${x.to}</strong></td><td>${esc(nmB(x, 'byName'))}</td></tr>`).join('')}</tbody></table></div>` : `<div class="muted-sm">${esc(T('noPriceChanges'))}</div>`);
  function renderReport() {
    const d = st.data;
    const list = purchase(d);
    const w = windowOf(d.cycle);
    const sum = noTotals();
    const bud = { CLIENT: null, CLEANING: null };
    d.branches.forEach((b) => BUDGETED.forEach((s) => { if (b.budget[s] !== null) bud[s] = (bud[s] || 0) + b.budget[s]; }));
    list.branches.forEach((b) => addTotals(sum, b.order.totals));
    // The budget side of the table leaves accessories out; their column shows only in a month that has some.
    const cols = SECTIONS.filter((s) => s !== 'ACCESSORY' || sum[s]);
    const all = [];
    list.suppliers.forEach((s) => s.rows.filter((r) => r.qty).forEach((r) => all.push(r)));
    const n = (v) => r3(v).toLocaleString('en-US');
    $('cl-body').innerHTML = `${monthPicker()}<div class="muted-sm" style="margin-bottom:8px;">${esc(T('period'))}: ${dayText(w.a)} — ${dayText(w.z)}</div>
      <div class="card"><h3 class="card-title">${esc(T(d.isFinance ? 'finBought' : 'bought'))}: ${esc(money(list.total))}</h3>${bars(sum, bud)}
      ${list.branches.length ? `<div class="table-wrap"><table class="rep-table"><thead><tr><th>${esc(T('branch'))}</th>${cols.map((s) => `<th>${esc(TM('sec', s))}${s === 'ACCESSORY' ? `<div class="muted-sm">${esc(T('outBudget'))}</div>` : ''}</th>`).join('')}<th>${esc(T('total'))}</th><th>${esc(T('budget'))}</th><th>${esc(T('left'))}</th></tr></thead><tbody>${list.branches.map((b) => { const all3 = sumOf(b.order.totals); const t = r3(all3 - (b.order.totals.ACCESSORY || 0)); const g = budOf(b.budget); return `<tr><td>${esc(nm(b))}</td>${cols.map((s) => `<td>${n(b.order.totals[s])}</td>`).join('')}<td><strong>${n(all3)}</strong></td><td>${g === null ? '—' : n(g)}</td><td class="${g !== null && r3(t - g) > 0 ? 'cl-chg' : ''}">${g === null ? '—' : `<span dir="ltr">${n(g - t)}</span>`}</td></tr>`; }).join('')}</tbody></table></div>` : `<div class="muted-sm">${esc(T(d.isFinance ? 'finNone' : 'buyNone'))}</div>`}${!d.isFinance && list.branches.some((b) => b.order.createdByUserId && !(b.order.boughtAt && !b.order.byLine) && b.order.items.some((it) => !it.buys && okOf(it))) ? `<div class="muted-sm" style="margin-top:8px;">${esc(T('expNote'))}</div>` : ''}</div>
      ${d.isFinance ? '' : missCard(d)}<div class="card" id="cr-prices"><h3 class="card-title">${esc(T('priceChanges'))}</h3>${changesTable(pricesIn(d.cycle))}</div>
      ${all.length ? `<div class="card"><h3 class="card-title">${esc(T('productsTab'))}</h3><div class="table-wrap"><table class="rep-table"><thead><tr><th>${esc(T('product'))}</th><th>${esc(T('qty'))}</th><th>${esc(T('price'))}</th><th>${esc(T('value'))}</th></tr></thead><tbody>${all.map((r) => `<tr><td class="st-wide">${esc(nm(r.p))}${priceNote(r.p.productId)}</td><td class="st-nw">${r.qty} ${esc(TM('units', r.p.unit))}</td><td>${r.price}</td><td>${n(r.value)}</td></tr>`).join('')}</tbody></table></div><button id="cl-excel" class="btn btn-success btn-block" style="margin-top:10px;" type="button">${esc(T('excel'))}</button></div>` : ''}`;
    wireMonth();
    if ($('cl-excel')) $('cl-excel').onclick = exportExcel;
  }

  // ---------------------------------------------------------------- supplier companies
  function renderSuppliers() {
    const d = st.data;
    const list = d.suppliers || [];
    const n = (s) => d.products.filter((p) => p.supplier.toLowerCase() === s.name.toLowerCase()).length;
    $('cl-body').innerHTML = `<button id="cs-new" class="btn btn-primary btn-block" style="margin-bottom:10px;" type="button">${esc(T('newSupplier'))}</button>
      <div class="card" style="padding-top:4px;">${list.map((s, i) => `<button type="button" class="cl-prod" data-cs="${i}"><span class="st-line-main"><strong>${esc(s.name)}</strong>${s.isActive ? '' : ` <span class="badge">${esc(T('hidden'))}</span>`}</span><span class="muted-sm">${n(s)} ${esc(T('supplierProducts'))}</span></button>`).join('')}</div>`;
    $('cs-new').onclick = () => openSupplierForm(null);
    root().querySelectorAll('[data-cs]').forEach((b) => { b.onclick = () => openSupplierForm(list[Number(b.dataset.cs)]); });
  }
  function openSupplierForm(s) {
    APP.openModal(`<h3 class="card-title">${esc(T(s ? 'editSupplier' : 'newSupplier'))}</h3><div class="form-group"><label class="form-label" for="cs-name">${esc(T('supplierName'))}</label><input id="cs-name" class="form-control" maxlength="60" value="${esc(s ? s.name : '')}" /></div>
      ${s ? `<div class="muted-sm" style="margin-bottom:10px;">${esc(T('renameHint'))}</div><label class="check-row"><input id="cs-on" type="checkbox" ${s.isActive ? 'checked' : ''} /> ${esc(T('supplierOn'))}</label>` : ''}${footer('cl-ok', T('save'))}`);
    wireClose();
    $('cl-ok').onclick = async () => {
      const r = await run('cleaningSaveSupplier', { current: s ? s.name : '', name: $('cs-name').value.trim(), isActive: s ? $('cs-on').checked : true }, T('saved'));
      if (r) reloadHere();
    };
  }

  // ---------------------------------------------------------------- who changed what
  async function loadLog() {
    try { const r = await API.call('cleaningGetLog', {}); st.log = r.rows; } catch (e) { APP.showToast(I18N.formatError(e.message)); }
    if (st.data && st.tab === 'log' && !st.branchId) render();
  }
  function renderLog() {
    if (!st.log) { $('cl-body').innerHTML = empty(I18N.t('loading')); return; }
    const val = (r, v) => (r.kind === 'UNIT' ? TM('units', v) : r.kind === 'SECTION' ? TM('sec', v) : r.kind === 'MISSED' ? String(v).replace(/^[A-Z]+/, (c) => TM('why', c)) : v === '' ? '—' : String(v));
    $('cl-body').innerHTML = st.log.length ? `<div class="card" style="padding-top:4px;">${st.log.map((r) => {
      const b = st.data.branches.find((x) => x.branchId === r.branchId);
      const p = r.productId ? nm(byId(r.productId)) : '';
      const day = /^D\d/.test(r.ref) ? ` · ${T('fromDay')} ${dayText(r.ref.slice(1))}` : '';
      const what = r.kind === 'MISSED' ? `${r.from} · ${val(r, r.to)}` : r.from !== '' ? `${T('from')} ${val(r, r.from)} ${T('to')} ${val(r, r.to)}${r.kind === 'ORDER_QTY' && Number(r.to) === 0 ? ` (${T('itemOff')})` : ''}` : (r.to !== '' ? val(r, r.to) : '');
      return `<div class="st-line"><div class="st-line-main"><strong>${esc(TM('kinds', r.kind))}${p ? `: ${esc(p)}` : ''}</strong><div>${esc(what + day)}</div><div class="muted-sm">${esc(nmB(r, 'byName'))} · ${esc(APP.formatDateShort(r.at))}${b ? ` · ${esc(nm(b))}` : ''}</div></div></div>`;
    }).join('')}</div>` : empty(T('logNone'));
  }

  function buildWorkbook(ExcelJS) {
    const L = I18N.lang;
    const list = purchase(st.data);
    const wb = new ExcelJS.Workbook();
    wb.creator = 'Flare Fitness';
    const thin = { style: 'thin', color: { argb: 'FFA6B4C8' } };
    const box = { top: thin, left: thin, bottom: thin, right: thin };
    list.suppliers.forEach((s) => {
      const heads = [T('product'), T('unit'), T('pack')].concat(list.branches.map(nm), [T('qty'), T('price'), T('value'), T('section')]);
      const ws = wb.addWorksheet((s.supplier === '—' ? 'Other' : s.supplier).replace(/[[\]:*?/\\]/g, ' ').substring(0, 31), { views: [{ rightToLeft: L === 'ar', state: 'frozen', ySplit: 2 }] });
      ws.addRow([`Flare Fitness — ${T('buy')} — ${s.supplier} — ${cycName(st.data.cycle)}`]);
      ws.mergeCells(1, 1, 1, heads.length);
      ws.getRow(1).height = 26;
      ws.getCell(1, 1).font = { name: 'Arial', size: 14, bold: true, color: { argb: 'FFFFFFFF' } };
      ws.getCell(1, 1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F2B46' } };
      ws.addRow(heads).eachCell((c) => { c.font = { name: 'Arial', bold: true, color: { argb: 'FFFFFFFF' } }; c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F4E79' } }; c.border = box; c.alignment = { wrapText: true }; });
      const nb = list.branches.length;
      const col = (i) => ws.getColumn(i).letter;
      const lines = s.rows.filter((r) => r.qty);
      lines.forEach((r) => {
        const row = ws.addRow([nm(r.p), TM('units', r.p.unit), r.p.pack].concat(list.branches.map((b) => r.branches[b.branchId] || ''), [r.qty, r.price, r.value, TM('sec', r.section)]));
        const n = row.number;
        row.getCell(nb + 4).value = { formula: `SUM(${col(4)}${n}:${col(nb + 3)}${n})`, result: r.qty };
        row.getCell(nb + 6).value = { formula: `${col(nb + 4)}${n}*${col(nb + 5)}${n}`, result: r.value };
        row.eachCell({ includeEmpty: true }, (c) => { c.font = { name: 'Arial', size: 10 }; c.border = box; c.alignment = { wrapText: true, vertical: 'top' }; });
        row.getCell(nb + 5).numFmt = '0.000';
        row.getCell(nb + 6).numFmt = '0.000';
      });
      const tr = ws.addRow([T('total')]);
      const vc = col(nb + 6);
      tr.getCell(nb + 6).value = { formula: `SUM(${vc}3:${vc}${lines.length + 2})`, result: s.total };
      tr.getCell(nb + 6).numFmt = '0.000';
      tr.eachCell((c) => { c.font = { name: 'Arial', bold: true }; c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE2E8F0' } }; });
      [40, 10, 16].concat(list.branches.map(() => 14), [11, 11, 13, 16]).forEach((w, i) => { ws.getColumn(i + 1).width = w; });
    });
    // Finance: every line that changed after it was bought, with both values.
    const mv = [];
    if (st.data.isFinance) list.branches.forEach((b) => b.order.items.forEach((it) => {
      if (it.okQty === null) return;
      const q = it.buys ? gotOf(it) : okOf(it);
      const v = it.buys ? spentOf(it) : r3(q * it.price);
      const pr = it.buys ? (q ? r3(v / q) : 0) : it.price;
      if (it.okQty !== q || it.okPrice !== pr) mv.push([nm(byId(it.productId)), nm(b), it.buys && it.buys.length ? it.buys.map((x) => x.s).filter((x, i, a) => a.indexOf(x) === i).join(' + ') : it.supplier, it.okQty, q, it.okPrice, pr, r3(it.okQty * it.okPrice), v]);
    }));
    if (mv.length) {
      const ws = wb.addWorksheet(T('finSheet').substring(0, 31), { views: [{ rightToLeft: L === 'ar', state: 'frozen', ySplit: 1 }] });
      const two = (k) => [`${T(k)} (${T('was')})`, T(k)];
      ws.addRow([T('product'), T('branch'), T('supplier')].concat(two('qty'), two('price'), two('value'))).eachCell((c) => { c.font = { name: 'Arial', bold: true, color: { argb: 'FFFFFFFF' } }; c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F4E79' } }; c.border = box; });
      mv.forEach((x) => ws.addRow(x).eachCell((c) => { c.font = { name: 'Arial', size: 10 }; c.border = box; }));
      [40, 16, 20, 13, 13, 13, 13, 13, 13].forEach((w, i) => { ws.getColumn(i + 1).width = w; if (i > 4) ws.getColumn(i + 1).numFmt = '0.000'; });
    }
    const ms = st.data.isFinance ? [] : missing(st.data);
    if (ms.length) {
      const ws = wb.addWorksheet(T('missT').substring(0, 31), { views: [{ rightToLeft: L === 'ar', state: 'frozen', ySplit: 1 }] });
      ws.addRow([T('product'), T('branch'), T('supplier'), T('approvedQty'), T('gotOf'), T('remains'), T('unit'), T('recReason'), T('status')]).eachCell((c) => { c.font = { name: 'Arial', bold: true, color: { argb: 'FFFFFFFF' } }; c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F4E79' } }; c.border = box; });
      ms.forEach((x) => ws.addRow([nm(x.p), nm(x.b), x.it.supplier, okOf(x.it), gotOf(x.it), leftOf(x.it), TM('units', x.p.unit), whyText(x.it.miss), T(x.it.miss && x.it.miss.shut ? 'missShut' : 'missOpen')]).eachCell((c) => { c.font = { name: 'Arial', size: 10 }; c.border = box; }));
      [40, 16, 20, 11, 13, 13, 10, 34, 18].forEach((w, i) => { ws.getColumn(i + 1).width = w; });
    }
    const ch = pricesIn(st.data.cycle);
    if (ch.length) {
      const ws = wb.addWorksheet(T('priceChanges').substring(0, 31), { views: [{ rightToLeft: L === 'ar', state: 'frozen', ySplit: 1 }] });
      ws.addRow([T('product'), T('fromDay'), T('oldPrice'), T('newPrice'), T('by')]).eachCell((c) => { c.font = { name: 'Arial', bold: true, color: { argb: 'FFFFFFFF' } }; c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F4E79' } }; c.border = box; });
      ch.forEach((x) => ws.addRow([nm(byId(x.productId)), x.day.split('-').reverse().join('/'), x.from, x.to, nmB(x, 'byName')]).eachCell((c) => { c.font = { name: 'Arial', size: 10 }; c.border = box; }));
      [3, 4].forEach((i) => { ws.getColumn(i).numFmt = '0.000'; });
      [40, 14, 13, 13, 24].forEach((w, i) => { ws.getColumn(i + 1).width = w; });
    }
    return wb;
  }
  async function exportExcel() {
    try {
      const wb = buildWorkbook(await EXT.loadExcelJs());
      const buf = await wb.xlsx.writeBuffer();
      const c = cyc(st.data.cycle);
      EXT.downloadBlob(new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), `Flare_Cleaning_Purchase_${c.y}-${String(c.m).padStart(2, '0')}.xlsx`);
    } catch (e) { APP.showToast(T('excelFail'), 5000); }
  }

  // ---------------------------------------------------------------- GS manager: budget
  async function loadBudget() {
    if (!st.year) st.year = Math.max(2027, cyc(st.data.currentCycle).y);
    const y = st.year;
    try { const r = await API.call('cleaningGetBudget', { year: y }); if (y !== st.year) return; st.budget = r; } catch (e) { APP.showToast(I18N.formatError(e.message)); }
    if (st.tab === 'budget' && !st.branchId) render();
  }

  function renderBudget() {
    const d = st.data;
    const bud = st.budget;
    if (!bud || bud.year !== st.year) { $('cl-body').innerHTML = empty(I18N.t('loading')); return; }
    const get = (b, m, s) => { const r = bud.rows.find((x) => x.branchId === b && x.month === m && x.section === s); return r ? r.amount : ''; };
    const sum = (f) => r3(bud.rows.filter(f).reduce((a, r) => a + r.amount, 0));
    const years = [];
    for (let y = 2027; y <= Math.max(2027, cyc(d.currentCycle).y) + 1; y++) years.push(y);
    const withBudget = d.branches.filter((b) => bud.rows.some((r) => r.branchId === b.branchId));
    const total = sum(() => true);
    $('cl-body').innerHTML = `<div class="form-group"><label class="form-label" for="cb-year">${esc(T('year'))}</label><select id="cb-year" class="form-control">${years.map((y) => `<option value="${y}" ${y === st.year ? 'selected' : ''}>${y}</option>`).join('')}</select></div>
      ${withBudget.length ? `<div class="card"><h3 class="card-title">${esc(T('yearTotal'))}: ${esc(money(total))}</h3><div class="table-wrap"><table class="rep-table"><thead><tr><th>${esc(T('branch'))}</th>${BUDGETED.map((s) => `<th>${esc(TM('sec', s))}</th>`).join('')}<th>${esc(T('total'))}</th></tr></thead><tbody>
        ${withBudget.map((b) => `<tr><td>${esc(nm(b))}</td>${BUDGETED.map((s) => `<td>${sum((r) => r.branchId === b.branchId && r.section === s).toLocaleString('en-US')}</td>`).join('')}<td><strong>${sum((r) => r.branchId === b.branchId).toLocaleString('en-US')}</strong></td></tr>`).join('')}
        <tr><td><strong>${esc(T('total'))}</strong></td>${BUDGETED.map((s) => `<td><strong>${sum((r) => r.section === s).toLocaleString('en-US')}</strong></td>`).join('')}<td><strong>${total.toLocaleString('en-US')}</strong></td></tr></tbody></table></div>
        <button id="cb-scale" class="btn btn-outline btn-block" style="margin-top:10px;" type="button">${esc(T('changeTotal'))}</button></div>` : `<div class="alert alert-info">${esc(T('noYear'))}</div>`}
      <div class="card"><div class="form-group"><label class="form-label" for="cb-branch">${esc(T('editBranch'))}</label><select id="cb-branch" class="form-control"><option value="">—</option>${d.branches.map((b) => `<option value="${esc(b.branchId)}" ${b.branchId === st.budBranch ? 'selected' : ''}>${esc(nm(b))}</option>`).join('')}</select></div>
        ${st.budBranch ? `<div class="muted-sm" style="margin-bottom:8px;">${esc(T('budgetHint'))} ${esc(TM('sec', 'ACCESSORY'))}: ${esc(T('outBudget'))}.</div><div class="cl-budgrid"><span></span>${BUDGETED.map((s) => `<strong>${esc(TM('sec', s))}</strong>`).join('')}
        ${MONTHS[I18N.lang].map((m, i) => `<span>${esc(m)}</span>${BUDGETED.map((s) => `<input class="form-control" inputmode="decimal" aria-label="${esc(m)} ${esc(TM('sec', s))}" data-bm="${i + 1}" data-bs="${s}" value="${get(st.budBranch, i + 1, s)}" />`).join('')}`).join('')}
        <strong>${esc(T('total'))}</strong>${BUDGETED.map((s) => `<strong data-bt="${s}"></strong>`).join('')}</div><button id="cb-save" class="btn btn-primary btn-block btn-big-cta" style="margin-top:12px;" type="button" data-busy>${esc(T('save'))}</button>` : ''}</div>`;
    $('cb-year').onchange = (e) => { st.year = Number(e.target.value); st.budget = null; render(); loadBudget(); };
    $('cb-branch').onchange = (e) => { st.budBranch = e.target.value; render(); };
    const inputs = [...root().querySelectorAll('[data-bm]')];
    const totals = () => BUDGETED.forEach((s) => { const el = root().querySelector(`[data-bt="${s}"]`); if (el) el.textContent = r3(inputs.filter((i) => i.dataset.bs === s).reduce((a, i) => a + num(i.value), 0)).toLocaleString('en-US'); });
    inputs.forEach((i) => { i.oninput = totals; i.onchange = () => { i.value = clean(i.value); totals(); }; i.onfocus = () => i.select(); });
    totals();
    if ($('cb-save')) $('cb-save').onclick = async () => {
      const r = await run('cleaningSaveBudget', { year: st.year, branchId: st.budBranch, values: inputs.map((i) => ({ month: Number(i.dataset.bm), section: i.dataset.bs, amount: clean(i.value) })) }, T('saved'));
      if (r) load();
    };
    if ($('cb-scale')) $('cb-scale').onclick = () => {
      APP.openModal(`<h3 class="card-title">${esc(T('changeTotal'))} ${st.year}</h3><div class="muted-sm" style="margin-bottom:10px;">${esc(T('changeTotalHint'))}</div><div class="form-group"><label class="form-label" for="cb-total">${esc(T('newTotal'))}</label><input id="cb-total" class="form-control" inputmode="numeric" value="${total}" /></div>${footer('cl-ok', T('save'))}`);
      wireClose();
      $('cl-ok').onclick = async () => { const r = await run('cleaningScaleBudget', { year: st.year, total: clean($('cb-total').value) }, T('saved')); if (r) { APP.closeModal(); load(); } };
    };
  }

  // ---------------------------------------------------------------- GS manager: items and prices
  function renderProducts() {
    const d = st.data;
    $('cl-body').innerHTML = `<button id="cp-new" class="btn btn-outline btn-block" style="margin-bottom:10px;" type="button">${esc(T('newProduct'))}</button>
      <input id="cp-search" class="form-control" type="search" placeholder="${esc(T('search'))}" value="${esc(st.pSearch)}" style="margin-bottom:10px;" />
      <div class="st-chips">${[['', T('all')]].concat(SECTIONS.map((s) => [s, TM('sec', s)])).map(([k, l]) => `<button type="button" class="pill-option ${st.pSec === k ? 'selected' : ''}" data-cp-sec="${k}">${esc(l)} (${d.products.filter((p) => !k || p.section === k).length})</button>`).join('')}</div>
      <div class="card" id="cp-list" style="padding-top:4px;"></div>`;
    const draw = () => {
      const words = st.pSearch.toLowerCase().split(/\s+/).filter(Boolean);
      const list = d.products.filter((p) => (!st.pSec || p.section === st.pSec) && words.every((w) => `${p.nameAr} ${p.nameEn} ${p.supplier}`.toLowerCase().includes(w)));
      $('cp-list').innerHTML = list.length ? list.map((p) => `<button type="button" class="cl-prod" data-cp="${p.productId}"><span class="st-line-main"><strong>${esc(nm(p))}</strong>${p.isActive ? '' : ` <span class="badge">${esc(T('hidden'))}</span>`}<span class="muted-sm" style="display:block;">${esc(TM('sec', p.section))} · ${unitText(p)} · ${esc(p.supplier)}</span>${priceNote(p.productId)}</span><strong class="st-nw">${esc(money(p.price))}</strong></button>`).join('') : `<div class="muted-sm" style="padding:10px 0;">${esc(T('noItems'))}</div>`;
      $('cp-list').querySelectorAll('[data-cp]').forEach((b) => { b.onclick = () => openProductForm(byId(b.dataset.cp)); });
    };
    $('cp-new').onclick = () => openProductForm(null);
    $('cp-search').oninput = (e) => { st.pSearch = e.target.value; draw(); };
    root().querySelectorAll('[data-cp-sec]').forEach((b) => { b.onclick = () => { st.pSec = b.dataset.cpSec; renderProducts(); }; });
    draw();
  }

  function openProductForm(p) {
    const cur = p || { nameAr: '', nameEn: '', section: st.pSec || 'CLEANING', supplier: '', unit: 'EA', pack: '', price: '', isActive: true };
    const hist = p ? (st.data.prices || []).filter((x) => x.productId === p.productId).reverse() : [];
    const sups = (st.data.suppliers || []).filter((s) => s.isActive || s.name === cur.supplier).map((s) => [s.name, s.name]);
    if (cur.supplier && !sups.some((s) => s[0] === cur.supplier)) sups.push([cur.supplier, cur.supplier]);
    const fld = (id, label, v, attrs) => `<div class="form-group"><label class="form-label" for="${id}">${esc(label)}</label><input id="${id}" class="form-control" value="${esc(v)}" ${attrs || ''} /></div>`;
    const sel = (id, label, opts, v) => `<div class="form-group"><label class="form-label" for="${id}">${esc(label)}</label><select id="${id}" class="form-control">${opts.map(([k, l]) => `<option value="${esc(k)}" ${k === v ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></div>`;
    APP.openModal(`<h3 class="card-title">${esc(T(p ? 'editProduct' : 'newProduct'))}</h3>${fld('cp-ar', T('nameAr'), cur.nameAr, 'dir="rtl" maxlength="120"')}${fld('cp-en', T('nameEn'), cur.nameEn, 'dir="ltr" maxlength="120"')}
      ${sel('cp-section', T('section'), SECTIONS.map((s) => [s, TM('sec', s)]), cur.section)}
      <div class="st-two">${sel('cp-unit', T('unit'), st.data.units.map((u) => [u, TM('units', u)]), cur.unit)}${fld('cp-price', `${T('price')} (${T('cur')})`, cur.price, 'inputmode="decimal" dir="ltr"')}</div>
      <div class="st-two">${fld('cp-pack', T('pack'), cur.pack, 'dir="ltr" maxlength="60"')}${sel('cp-sup', T('supplier'), [['', T('noSupplier')]].concat(sups, [['+', T('newSupplier')]]), cur.supplier)}</div><div id="cp-supnew-w" style="display:none;">${fld('cp-supnew', T('supplierName'), '', 'maxlength="60"')}</div>
      ${p ? `<div id="cp-day-w" class="form-group" style="display:none;"><label class="form-label" for="cp-day">${esc(T('priceFrom'))}</label><input id="cp-day" class="form-control" type="date" min="${esc(st.data.today || '')}" value="${esc(st.data.today || '')}" /><div class="muted-sm">${esc(T('priceFromHint'))}</div></div>` : ''}
      <label class="check-row"><input id="cp-active" type="checkbox" ${cur.isActive ? 'checked' : ''} /> ${esc(T('visible'))}</label>${hist.length ? `<div class="rep-section" style="margin:10px 0;"><h4>${esc(T('priceHist'))}</h4>${hist.map((x) => `<div class="list-row"><span>${esc(T('fromDay'))} ${dayText(x.day)}: <strong>${x.from} ${ARR()} ${x.to}</strong><div class="muted-sm">${esc(nmB(x, 'byName'))}${x.planned ? ` · ${esc(T('planned'))}` : ''}</div></span>${x.planned ? `<button type="button" class="btn btn-outline btn-sm" data-cp-cancel="${esc(x.priceId)}" data-busy>${esc(T('cancelPlan'))}</button>` : ''}</div>`).join('')}</div>` : ''}${footer('cl-ok', T('save'))}`);
    wireClose();
    const v = (id) => $(id).value.trim();
    if (p) $('cp-price').oninput = () => { $('cp-day-w').style.display = num(v('cp-price')) !== p.price ? '' : 'none'; };
    document.querySelectorAll('[data-cp-cancel]').forEach((b) => { b.onclick = async () => { if (await run('cleaningCancelPrice', { priceId: b.dataset.cpCancel }, T('done'))) reloadHere(); }; });
    $('cp-sup').onchange = () => { $('cp-supnew-w').style.display = $('cp-sup').value === '+' ? '' : 'none'; };
    $('cl-ok').onclick = async () => {
      if (v('cp-sup') === '+' && !v('cp-supnew')) { APP.showToast(I18N.formatError('CLEAN_SUPPLIER_NAME')); return; }
      const r = await run('cleaningSaveProduct', { productId: p ? p.productId : '', nameAr: v('cp-ar'), nameEn: v('cp-en'), section: v('cp-section'), unit: v('cp-unit'), price: clean(v('cp-price')), priceFrom: p && $('cp-day').value ? $('cp-day').value : '', pack: v('cp-pack'), supplier: v('cp-sup') === '+' ? v('cp-supnew') : v('cp-sup'), isActive: $('cp-active').checked }, T('saved'));
      if (r) reloadHere();
    };
  }

  window.FLARE_CLEANING = { load, render, reset() { st = fresh(); }, _test: { state: () => st, purchase, buildWorkbook } };
})();
