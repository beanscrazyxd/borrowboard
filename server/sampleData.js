const daysFromNow = days => new Date(Date.now() + days * 86400000);

export async function seedInventory(Item) {
  const examples = [
    { name: 'Sony A7 IV Camera', category: 'Camera', total: 3, location: 'Studio A', checkedOut: 1 },
    { name: 'RØDE Wireless GO II', category: 'Audio', total: 4, location: 'Audio cabinet', checkedOut: 2 },
    { name: 'MacBook Pro 14″', category: 'Computing', total: 5, location: 'Tech locker', checkedOut: 0 },
    { name: 'Manfrotto Tripod', category: 'Accessories', total: 4, location: 'Studio B', checkedOut: 0 },
    { name: 'Zoom H6 Recorder', category: 'Audio', total: 2, location: 'Audio cabinet', checkedOut: 0 },
    { name: 'Aputure LED Light', category: 'Accessories', total: 3, location: 'Studio A', checkedOut: 0 },
  ];
  for (const [index, example] of examples.entries()) {
    const { checkedOut, ...item } = example;
    const loans = checkedOut ? [{
      borrower: index === 0 ? 'Alex Morgan' : 'Jamie Chen',
      quantity: checkedOut, borrowedAt: daysFromNow(-2), dueAt: daysFromNow(5), returnedAt: null,
    }] : [];
    // Reverse creation times make the sample register easy to scan.
    await Item.updateOne({ name: item.name }, {
      $setOnInsert: { ...item, available: item.total - checkedOut, loans, createdAt: daysFromNow(-index) },
    }, { upsert: true, timestamps: false });
  }
}
