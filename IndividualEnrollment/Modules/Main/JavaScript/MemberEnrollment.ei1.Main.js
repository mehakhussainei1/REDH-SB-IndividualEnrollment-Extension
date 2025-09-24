define("MemberEnrollment.ei1.Main", [
  "MemberEnrollment.ei1.Main.View",
  "MemberEnrollment.ei1.AddDependent.Edit.View",
  "MemberEnrollment.ei1.PlanOptions.View",
  "MemberEnrollment.ei1.PlanOptions.Main",
  "MemberEnrollment.ei1.ReviewPlan.View",
  "MemberEnrollment.ei1.ReviewPlan.Main",
  "MemberEnrollment.ei1.CheckoutSignature.View",
  "MemberEnrollment.ei1.MemberEnrolled.View",
  "MemberEnrollment.ei1.MemberEnrolled.Main",
  "MemberEnrollment.ei1.LoginPage.Model",
], function (AddMemberMainView,AddDependentEditView, PlanOptionsView, planOptionsMain, ReviewPlanView, ReviewPlanMain, CheckoutSignatureView, MemberEnrolledView, MemberEnrolledMain, LoginPageModel) {
  "use strict";

  return {

    mountToApp: function (container) {
      planOptionsMain.mountToApp(container);
      ReviewPlanMain.mountToApp(container);
      MemberEnrolledMain.mountToApp(container);

      var PageType = container.getComponent("PageType");
      var userProfile = container.getComponent("UserProfile");
      var environment = container.getComponent("Environment");
      var layout = container.getComponent('Layout'); 
      var loginRegisterPageComponent = container.getComponent("LoginRegisterPage");       
      var cart = container.getComponent("Cart");

      jQuery(document).on('click', '#order-wizard-step-button-continue', function() {
        var agentValue = jQuery('#agent').val(); 

        var agentData = {
        fieldId: "custbody_ei1_reef_agent",
        type: "string",
        value: agentValue,
      };
      
      cart.setTransactionBodyField(agentData)
          .then(function () {
              // console.log("Agent data sent successfully!");
          })
          .fail(function (error) {
              console.error("setTransactionBodyField failed:", error);
          });
      })
      
       if (layout) {
        layout.on("afterShowContent", function (viewName) {
          // console.log("Current view:", viewName);
          if (viewName === "checkout") {
            cart.getLines().then(function (lines) {
              if (!lines || lines.length === 0) {
                //console.log("Cart empty, redirecting...");
                var baseUrl = SC.ENVIRONMENT.siteSettings.touchpoints.home;
                //console.log(baseUrl);
                window.location.href = baseUrl + "/add-member";
              } else {
                //console.log("Cart has items, stay on checkout");
              }
            });
          }
        });
      }

      if(PageType){
        createPages(PageType, userProfile, container);
      }

      if (loginRegisterPageComponent) {
		    loginRegisterPageComponent.on('beforeRegister', function (obj) {
          var model = new LoginPageModel();
          model.fetch({
              data: { email: obj.email }
          }).then(function (res) {
            if (res.stage === "Lead") {
                  $('.login-register-register-form-messages').hide();
                  $('.register-form-bottom-section').show();
              }
          })
        })
      }

      if(layout){
        userProfile.getUserProfile().then(function(res) {
            layout.addChildView('MemberEnrollment.ei1.CheckoutSignature.View', function () {
                return new CheckoutSignatureView({
                    container: container,
                    userProfile: res 
                });
            });
        });
      }

      // Add transaction tracker
      var myTracker = {
          trackTransaction: function (transaction) {
              // console.log('Tracking transaction:', transaction);
      
              window._transactionTracked = true;
          }
      }; 

      environment.addTracker(myTracker);
      
      // On order-confirmation, check if transaction made so logout after 10 seconds
      layout.on('afterShowContent', function () {
          var currentFragment = Backbone.history.fragment;  
          var login = environment.getSiteSetting('touchpoints.login');
          var origin = 'home';
          var hash = 'add-member';
  
          var loginUrl = login + '&origin=' + origin + '&origin_hash=' + hash; 

            var checkInterval = setInterval(function () {
              if (window._transactionTracked) {  
                  var logout_URL = environment.getSiteSetting("touchpoints.logout");
  
                  setTimeout(function () {
                      // console.log('Logout:', logout_URL);
                      window.location.href = logout_URL;
  
                      setTimeout(function () {
                          window.location.href = loginUrl;
                      }, 1500);
                  }, 7000);
  
                  clearInterval(checkInterval);
              } 
          }, 300);     
          
      });
      
      //Redirect login changes
      container.getLayout().on('beforeRender', function () {
        var login = environment.getSiteSetting('touchpoints.login');
        var origin = 'home';
        var hash = 'add-member';

        var loginUrl = login + '&origin=' + origin + '&origin_hash=' + hash;

        $(document).ready(function () {
          if ($('.enroll-now-custom-logout').length > 0) {
            $('.enroll-now-custom-logout').each(function () {
              $(this).attr('href', loginUrl)
            });
          }
        })
      })

      //onsole.log(userProfile); //jbt
      if (userProfile) {
        var userDetails = userProfile.getUserProfile().then(function (res) {
          layout.addToViewContextDefinition(
            "Home.View",
            "isloggedin",
            "string",
            function () {
              return res.isloggedin;
            }
          );
        });
      }

    },
  };

  function createPages(PageType, userProfile, container){
    PageType.registerPageType({
      name: "AddMember",
      routes: ["add-member"],
      view: AddMemberMainView,
      defaultTemplate: {
        name: "AddDependent_form.tpl",
        displayName: "Add Member",
      },
      options:{
        userProfile: userProfile.getUserProfile(),
        container: container
      }
    });

    PageType.registerPageType({
      name: "AddDependent",
      routes: ["add-member/:type", "add-member/:type/:id"],
      view: AddDependentEditView,
      defaultTemplate: {
        name: "AddDependent_form_edit.tpl",
        displayName: "Add Dependent",
      },
      options:{
        userProfile: userProfile,
      }
    });
  }

});

