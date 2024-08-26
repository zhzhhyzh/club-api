// Member Requests File

module.exports = (sequelize, Sequelize) => {
  const psmbrrqt = sequelize.define("psmbrrqt", {
    psmbruid: {
      type: Sequelize.STRING(255),
      allowNull: false,
      // Member ID (Requestee)
    },
    psnotref: {
      type: Sequelize.STRING(50),
      allowNull: false
      // Notification Reference Number
    },
    psrqttyp: {
      type: Sequelize.STRING(10),
      allowNull: false
      // Request Type (REQTYP: AD - Assigned Main Driver, OT - Others)
    },
    psrqtaut: {
      type: Sequelize.STRING(10),
      defaultValue: "PEN"
      // Request Authorized ? (APRV: PEN - Pending, APV - Approved, REJ - Rejected, CNL - Cancelled)
    },
    psrqtaud: {
      type: Sequelize.DATE,
      // Request Authorized Date
    },
    psrqtdat: {
      type: Sequelize.DATE,
      defaultValue: new Date()
      // Request Date
    },
    psrqtmbr: {
      type: Sequelize.STRING(25),
      allowNull: false
      // Requestor Member UID
    },
    psrqtrmk: {
      type: Sequelize.STRING(255),
      defaultValue: ""
      // Requester Remarks
    },
    psrqtkey: {
      type: Sequelize.STRING(255),
      allowNull: false
      // Request Key (Vehicle ID ? Other ID ? )
    }
  }, { freezeTableName: true },
    {
      indexes: [
        {
          unique: true,
          fields: ['psmbruid', 'psnotref', 'psrqtkey']
        }
      ]
    });

  return psmbrrqt;
};