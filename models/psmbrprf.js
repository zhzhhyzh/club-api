// Member Profile

module.exports = (sequelize, Sequelize) => {
  const psmbrprf = sequelize.define("psmbrprf", {
    psmbruid: {
      type: Sequelize.STRING(255),
      allowNull: false
      // Member ID
    },
    psmbridn: {
      type: Sequelize.STRING(255),
      defaultValue: ""
      // Member ID Number -- Display Purpose only
    },
    psmbrnme: {
      type: Sequelize.STRING(255),
      allowNull: false
      // Name
    },
    psmbrpnm: {
      type: Sequelize.STRING(255),
      defaultValue: ""
      // Preferred Name
    },
    psmbrphn: {
      type: Sequelize.STRING(30),
      allowNull: false
      // Phone Number - Raw
    },
    psmbrctc: {
      type: Sequelize.STRING(5),
      allowNull: false
      // Phone Number Prefix. E.g. +60 (PHNPRE)
    },
    psmbrraw: {
      type: Sequelize.STRING(20),
      allowNull: false
      // Phone Number (Number Part)
    },
    psmbreml: {
      type: Sequelize.STRING(255),
      allowNull: false,
      // Email Address
    },
    psmbrsts: {
      type: Sequelize.STRING(1),
      defaultValue: "A"
      // Account Status - General Code (USRSTS: A - Active, L - Locked , C - Closed, E - Expired)
    },
    psmbrstd: {
      type: Sequelize.DATE,
      defaultValue: new Date()
      // Account Status Date
    },
    psmbrdob: {
      type: Sequelize.STRING(10),
      defaultValue: ""
      // Date of Birth YYYY-MM-DD
    },
    psmbrtyp: {
      type: Sequelize.STRING(10),
      defaultValue: "FREE"
      // Member Type - MEMTYPE
    },
    psmbrpic: {
      type: Sequelize.STRING(255),
      defaultValue: ""
      // Profile Picture
    },
    psmbrtad: {
      type: Sequelize.DATE,
      defaultValue: new Date()
      // Member Tier Last Upgrade Datetime
    },
    psmbrpln: {
      type: Sequelize.STRING(10),
      defaultValue: "1"
      // Member Preferred Language (LANG: 1 - English, 2 - Chinese, 3 - Malay)
    },
    psmbrsal: {
      type: Sequelize.STRING(10),
      defaultValue: ""
      // Member Salutation -- Update after application approved (SALTN)
    },
    psmbrfnm: {
      type: Sequelize.STRING(255),
      defaultValue: ""
      // Member Full Name as Per NRIC
    },
    psmbrcac: {
      type: Sequelize.DECIMAL(15, 2),
      defaultValue: 0
      // Member Accumulated Spending Amount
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
          fields: ['psmbruid', 'psmbrphn', 'psmbreml', 'psmbridn']
        }
      ]
    });

  return psmbrprf;
};