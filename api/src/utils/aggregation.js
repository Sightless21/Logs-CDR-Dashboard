export const asrField = (answeredField, totalField) => ({
  $round: [
    {
      $multiply: [
        {
          $divide: [
            answeredField,
            { $cond: [{ $eq: [totalField, 0] }, 1, totalField] },
          ],
        },
        100,
      ],
    },
    2,
  ],
});
