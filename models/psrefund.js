// Refund Request

module.exports = (sequelize, Sequelize) => {
  const psrefund = sequelize.define("psrefund", {
    psrefrfn: {
      type: Sequelize.STRING(255),
      allowNull: false,
      // Refund Reference Number - Auto Generate (UUIDV4)
    },
    psmbruid: {
      type: Sequelize.STRING(25),
      allowNull: false,
      // Member UID
    },
    pspayref: {
      type: Sequelize.STRING(50),
      allowNull: false
      // Payment Reference
    },
    psrefamt: {
      type: Sequelize.DECIMAL(25, 5),
      allowNull: false
      // Refund Amount (Can be default from Payment File / Manual Set)
    },
    psrefcnt: {
      type: Sequelize.STRING(30),
      defaultValue: ""
      // Contact Phone Number (If required to overwrite the member profile data)
    },
    psrefnme: {
      type: Sequelize.STRING(50),
      defaultValue: ""
      // Contact Person Name (If required to overwrite the member profile data)
    },
    psrefeml: {
      type: Sequelize.STRING(255),
      defaultValue: ""
      // Contact Person Email (If required to overwrite the member profile data)
    },
    psrefbnc: {
      type: Sequelize.STRING(10),
      defaultValue: ""
      // Refund Bank (BANK)
    },
    psrefacc: {
      type: Sequelize.STRING(50),
      defaultValue: ""
      // Refund Bank Account Number
    },
    psrefacn: {
      type: Sequelize.STRING(255),
      defaultValue: ""
      // Refund Bank Account Holder Name
    },
    psrefdat: {
      type: Sequelize.DATE,
      defaultValue: new Date()
      // Refund Raised Date
    },
    psrefsts: {
      type: Sequelize.STRING(1),
      defaultValue: "P"
      // Refund Status (REFSTS: P - Pending, W - Work in Progress, C - Completed) 
    },
    psrefstd: {
      type: Sequelize.DATE,
      defaultValue: new Date()
      // Refund Status Date
    },
    psrefrcp: {
      type: Sequelize.STRING(255),
      defaultValue: ""
      // Refund Receipt (Upload Document)
    },
    psrefctd: {
      type: Sequelize.DATE,
      // Refund Completed Date
    },
    psrefpic: {
      type: Sequelize.STRING(25),
      defaultValue: ""
      // Refund PIC
    },
    crtuser: {
      type: Sequelize.STRING(255)
      // Creation User
    },
    mntuser: {
      type: Sequelize.STRING(255)
      // Last Maint User
    }
  }, { freezeTableName: true },
    {
      indexes: [
        {
          unique: true,
          fields: ['pspgwcde', 'pspgwnme']
        }
      ]
    });

  return psrefund;
};