---
title: Selector Memoization Basics
layout: question
slug: selector-memoization
format: quiz
difficulty: medium
layer: state
topics: [selectors]
skill: state-selectors
minutes: 10
summary: Quick checks on when and why to use memoized selectors in Redux.
---

What is the primary purpose of using reselect's createSelector?
{% include quiz.html id="selector-memoization-1"
   question="What is the primary purpose of using reselect's createSelector?"
   options="A|To automatically persist state to localStorage;;B|To derive computed data from the store while avoiding expensive recalculations;;C|To dispatch actions asynchronously;;D|To bind action creators to component props"
   correct="B"
   explanation="Option A is incorrect because createSelector does not handle persistence; that is done by middleware like redux-persist. Option C is incorrect because async actions are handled by redux-thunk or redux-saga, not selectors. Option D is incorrect because binding action creators is done by connect or useDispatch, not selectors. Option B correctly describes memoization: the selector runs only when its inputs change, preventing expensive recalculations on every state change."
 %}

The todo list holds the same values as before, yet a memoized selector over it recomputes. Which of these can cause that?
{% include quiz.html id="selector-memoization-2"
   question="The todo list holds the same values as before, yet a memoized selector over it recomputes. Which of these can cause that?"
   options="A|The state tree is deeply cloned but leaf values are unchanged;;B|A parent component re-renders due to a context change;;C|An action changes a different slice of the state;;D|The selector is called twice with the same state object"
   correct="A"
   explanation="createSelector compares the results of its input selectors by reference, not by value. A deep clone gives every nested object a new reference, so the input selector returns a new list and the result function runs again. In options B and D the state is the same object, so the cached result is returned. In option C the root state is new, but the input selector still returns the same list."
 %}

## Related

- Reading: [Selectors](../state/selectors.html) · [State Basics](../state/state.html)
- Agent Skill: `state-selectors`