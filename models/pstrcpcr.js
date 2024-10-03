// Training Course Participants

module.exports = (sequelize, Sequelize) => {
  const pstrcpcr = sequelize.define("pstrcpcr", {
    pstrcref: {
      type: Sequelize.STRING(255),
      allowNull: false,
      // Training Reference
    },
    psmbruid: {
      type: Sequelize.STRING(255),
      allowNull: false
      // Member ID
    },
    pspcrsts: {
      type: Sequelize.STRING(10),
      defaultValue: "B"
      // Booking Status (BKSTS: B - Booked, C - Cancelled, N - No Show)
    }
  }, { freezeTableName: true },
    {
      indexes: [
        {
          unique: true,
          fields: ['pstrcref', 'psmbruid']
        }
      ]
    });

  return pstrcpcr;
};